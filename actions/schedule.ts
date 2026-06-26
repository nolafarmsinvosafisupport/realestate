'use server'

import { revalidatePath } from 'next/cache'
import { db } from '@/lib/db'
import { requireAssignment } from '@/lib/auth'
import { ScheduleStatus } from '@prisma/client'

export async function addScheduleEntry(
  clientId: string,
  data: { dateLabel: string; label: string; status?: ScheduleStatus }
) {
  await requireAssignment(clientId)

  const maxPos = await db.scheduleEntry.aggregate({ where: { clientId }, _max: { position: true } })
  const position = (maxPos._max.position ?? -1) + 1

  const entry = await db.scheduleEntry.create({
    data: {
      clientId,
      dateLabel: data.dateLabel || '—',
      label: data.label || 'Entry',
      status: data.status ?? 'upcoming',
      position,
    },
  })

  revalidatePath(`/clients/${clientId}`)
  return entry
}

export async function updateScheduleEntry(
  clientId: string,
  entryId: string,
  data: { dateLabel?: string; label?: string; status?: ScheduleStatus }
) {
  await requireAssignment(clientId)

  await db.scheduleEntry.update({
    where: { id: entryId },
    data,
  })

  revalidatePath(`/clients/${clientId}`)
}

export async function deleteScheduleEntry(clientId: string, entryId: string) {
  await requireAssignment(clientId)
  await db.scheduleEntry.delete({ where: { id: entryId } })
  revalidatePath(`/clients/${clientId}`)
}
