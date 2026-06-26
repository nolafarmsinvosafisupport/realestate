'use server'

import { revalidatePath } from 'next/cache'
import { db } from '@/lib/db'
import { requireRole, getCurrentUser } from '@/lib/auth'
import { logActivity, diffObjects } from '@/lib/activity'
import { todayLabel } from '@/lib/utils'
import { ClientType, HeatStatus } from '@prisma/client'
import { z } from 'zod'

const clientSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  phone: z.string().optional(),
  address: z.string().optional(),
  type: z.nativeEnum(ClientType),
  heat: z.nativeEnum(HeatStatus),
  firstContact: z.string().optional(),
  lastContact: z.string().optional(),
  notes: z.string().optional(),
})

export async function createClient(data: z.infer<typeof clientSchema>) {
  const { userId, role } = await getCurrentUser()

  // Lead gen can only create leads
  if (role === 'lead_generation' && data.type !== 'lead') {
    throw new Error('Lead generation role can only create lead type clients')
  }
  if (role === 'transaction_coordinator') {
    throw new Error('Transaction coordinators cannot create clients')
  }

  const parsed = clientSchema.parse(data)
  const today = todayLabel()

  const client = await db.client.create({
    data: {
      ...parsed,
      createdBy: userId,
      firstContact: parsed.firstContact || today,
      lastContact: parsed.lastContact || today,
      financials: {
        create: {
          label: parsed.type === 'contractor' ? 'Renovation / Contractor' : parsed.type,
          updatedBy: userId,
        },
      },
      timelineEntries: {
        create: {
          dateLabel: today,
          eventText: 'Client added to CRM',
          createdBy: userId,
        },
      },
    },
  })

  await logActivity({
    userId,
    userName: '', // filled by caller if needed
    clientId: client.id,
    action: 'create_client',
    entityType: 'client',
    entityId: client.id,
    changes: { name: { old: null, new: parsed.name }, type: { old: null, new: parsed.type } },
  })

  revalidatePath('/dashboard')
  revalidatePath('/clients')
  return client
}

export async function updateClient(
  id: string,
  data: Partial<z.infer<typeof clientSchema>>
) {
  const { userId } = await requireRole('admin')

  const before = await db.client.findUniqueOrThrow({ where: { id } })
  const updated = await db.client.update({ where: { id }, data })

  const changes = diffObjects(
    before as unknown as Record<string, unknown>,
    updated as unknown as Record<string, unknown>
  )

  await logActivity({
    userId,
    userName: '',
    clientId: id,
    action: 'update_client',
    entityType: 'client',
    entityId: id,
    changes,
  })

  revalidatePath('/dashboard')
  revalidatePath('/clients')
  revalidatePath(`/clients/${id}`)
}

export async function deleteClient(id: string) {
  const { userId } = await requireRole('admin')

  const client = await db.client.findUniqueOrThrow({ where: { id }, select: { name: true, type: true } })
  await db.client.delete({ where: { id } })

  await logActivity({
    userId,
    userName: '',
    clientId: undefined,
    action: 'delete_client',
    entityType: 'client',
    entityId: id,
    changes: { name: { old: client.name, new: null }, type: { old: client.type, new: null } },
  })

  revalidatePath('/dashboard')
  revalidatePath('/clients')
}

export async function updateClientNotes(id: string, notes: string) {
  const { userId } = await getCurrentUser()

  await db.client.update({ where: { id }, data: { notes } })

  await logActivity({
    userId,
    userName: '',
    clientId: id,
    action: 'update_notes',
    entityType: 'client',
    entityId: id,
  })

  revalidatePath(`/clients/${id}`)
}

export async function assignClientToTC(clientId: string, tcUserId: string) {
  const { userId } = await requireRole('admin')

  await db.clientAssignment.upsert({
    where: { clientId_userId: { clientId, userId: tcUserId } },
    create: { clientId, userId: tcUserId, assignedBy: userId },
    update: { assignedBy: userId },
  })

  await logActivity({
    userId,
    userName: '',
    clientId,
    action: 'assign_client',
    entityType: 'client',
    entityId: clientId,
    changes: { assignedTo: { old: null, new: tcUserId } },
  })

  revalidatePath(`/clients/${clientId}`)
  revalidatePath('/admin/users')
}

export async function unassignClientFromTC(clientId: string, tcUserId: string) {
  await requireRole('admin')
  await db.clientAssignment.delete({
    where: { clientId_userId: { clientId, userId: tcUserId } },
  })
  revalidatePath(`/clients/${clientId}`)
}
