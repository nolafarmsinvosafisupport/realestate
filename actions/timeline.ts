'use server'

import { revalidatePath } from 'next/cache'
import { db } from '@/lib/db'
import { getCurrentUser, requireAssignment } from '@/lib/auth'
import { logActivity } from '@/lib/activity'
import { todayLabel } from '@/lib/utils'

export async function addTimelineEntry(
  clientId: string,
  data: { dateLabel?: string; eventText: string }
) {
  const { userId } = await getCurrentUser()
  await requireAssignment(clientId)

  const dateLabel = data.dateLabel || todayLabel()

  const entry = await db.timelineEntry.create({
    data: {
      clientId,
      dateLabel,
      eventText: data.eventText,
      createdBy: userId,
    },
  })

  // Update lastContact on the client
  await db.client.update({ where: { id: clientId }, data: { lastContact: dateLabel } })

  await logActivity({
    userId,
    userName: '',
    clientId,
    action: 'add_timeline',
    entityType: 'timeline',
    entityId: entry.id,
    changes: { date: { old: null, new: dateLabel }, event: { old: null, new: data.eventText } },
  })

  revalidatePath(`/clients/${clientId}`)
  return entry
}

export async function updateTimelineEntry(
  clientId: string,
  entryId: string,
  data: { dateLabel: string; eventText: string }
) {
  const { userId } = await requireAssignment(clientId)

  await db.timelineEntry.update({
    where: { id: entryId },
    data: { dateLabel: data.dateLabel, eventText: data.eventText },
  })

  revalidatePath(`/clients/${clientId}`)
}

export async function deleteTimelineEntry(clientId: string, entryId: string) {
  await requireAssignment(clientId)
  await db.timelineEntry.delete({ where: { id: entryId } })
  revalidatePath(`/clients/${clientId}`)
}
