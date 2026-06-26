'use server'

import { revalidatePath } from 'next/cache'
import { db } from '@/lib/db'
import { getCurrentUser, requireAssignment } from '@/lib/auth'
import { logActivity } from '@/lib/activity'
import { DocType } from '@prisma/client'
import { todayLabel } from '@/lib/utils'

export async function addDocument(
  clientId: string,
  data: {
    name: string
    type: DocType
    dateLabel?: string
    notes?: string
    fileUrl?: string
    fileName?: string
    fileSize?: number
  }
) {
  const { userId } = await getCurrentUser()
  await requireAssignment(clientId)

  const doc = await db.document.create({
    data: {
      clientId,
      name: data.name,
      type: data.type,
      dateLabel: data.dateLabel || todayLabel(),
      notes: data.notes ?? null,
      fileUrl: data.fileUrl ?? null,
      fileName: data.fileName ?? null,
      fileSize: data.fileSize ?? null,
      createdBy: userId,
    },
  })

  await logActivity({
    userId,
    userName: '',
    clientId,
    action: 'add_document',
    entityType: 'document',
    entityId: doc.id,
    changes: { name: { old: null, new: data.name }, type: { old: null, new: data.type } },
  })

  revalidatePath(`/clients/${clientId}`)
  return doc
}

export async function removeDocument(clientId: string, docId: string) {
  const { userId } = await getCurrentUser()
  await requireAssignment(clientId)

  const doc = await db.document.findUniqueOrThrow({ where: { id: docId }, select: { name: true, type: true } })
  await db.document.delete({ where: { id: docId } })

  await logActivity({
    userId,
    userName: '',
    clientId,
    action: 'remove_document',
    entityType: 'document',
    entityId: docId,
    changes: { name: { old: doc.name, new: null } },
  })

  revalidatePath(`/clients/${clientId}`)
}
