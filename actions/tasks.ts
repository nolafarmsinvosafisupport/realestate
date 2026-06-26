'use server'

import { revalidatePath } from 'next/cache'
import { db } from '@/lib/db'
import { getCurrentUser, requireAssignment } from '@/lib/auth'
import { logActivity } from '@/lib/activity'

export async function addTask(
  clientId: string,
  data: {
    text: string
    label?: string | null
    labelColor?: string | null
    labelBg?: string | null
    urgent?: boolean
  }
) {
  const { userId } = await getCurrentUser()
  await requireAssignment(clientId)

  const maxPos = await db.task.aggregate({ where: { clientId }, _max: { position: true } })
  const position = (maxPos._max.position ?? -1) + 1

  const task = await db.task.create({
    data: {
      clientId,
      text: data.text,
      label: data.label ?? null,
      labelColor: data.labelColor ?? null,
      labelBg: data.labelBg ?? null,
      urgent: data.urgent ?? (data.label?.toLowerCase() === 'urgent'),
      position,
      createdBy: userId,
    },
  })

  await logActivity({
    userId,
    userName: '',
    clientId,
    action: 'add_task',
    entityType: 'task',
    entityId: task.id,
    changes: { text: { old: null, new: data.text }, label: { old: null, new: data.label } },
  })

  revalidatePath(`/clients/${clientId}`)
  return task
}

export async function toggleTask(clientId: string, taskId: string) {
  const { userId } = await getCurrentUser()
  await requireAssignment(clientId)

  const task = await db.task.findUniqueOrThrow({ where: { id: taskId } })
  const nowDone = !task.done

  const updated = await db.task.update({
    where: { id: taskId },
    data: {
      done: nowDone,
      completedAt: nowDone ? new Date() : null,
    },
  })

  await logActivity({
    userId,
    userName: '',
    clientId,
    action: nowDone ? 'complete_task' : 'reopen_task',
    entityType: 'task',
    entityId: taskId,
    changes: { text: { old: task.text, new: task.text }, done: { old: task.done, new: nowDone } },
  })

  revalidatePath(`/clients/${clientId}`)
  return updated
}

export async function updateTaskLabel(
  clientId: string,
  taskId: string,
  label: string | null,
  labelColor: string | null,
  labelBg: string | null
) {
  const { userId } = await getCurrentUser()
  await requireAssignment(clientId)

  await db.task.update({
    where: { id: taskId },
    data: {
      label,
      labelColor,
      labelBg,
      urgent: label?.toLowerCase() === 'urgent',
    },
  })

  revalidatePath(`/clients/${clientId}`)
}

export async function deleteTask(clientId: string, taskId: string) {
  const { userId } = await getCurrentUser()
  await requireAssignment(clientId)

  await db.task.delete({ where: { id: taskId } })
  revalidatePath(`/clients/${clientId}`)
}
