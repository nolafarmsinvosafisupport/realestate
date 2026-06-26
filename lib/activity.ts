import { Prisma } from '@prisma/client'
import { db } from './db'

type LogActivityParams = {
  userId: string
  userName: string
  clientId?: string
  action: string
  entityType: string
  entityId?: string
  changes?: Record<string, { old: unknown; new: unknown }>
  ipAddress?: string
}

export async function logActivity(params: LogActivityParams) {
  try {
    await db.activityLog.create({
      data: {
        userId: params.userId,
        userName: params.userName,
        clientId: params.clientId ?? null,
        action: params.action,
        entityType: params.entityType,
        entityId: params.entityId ?? null,
        changes: params.changes as Prisma.InputJsonValue | undefined,
        ipAddress: params.ipAddress ?? null,
      },
    })
  } catch {
    // Log failures must never break the primary operation
  }
}

export function diffObjects(
  before: Record<string, unknown>,
  after: Record<string, unknown>
): Record<string, { old: unknown; new: unknown }> {
  const changes: Record<string, { old: unknown; new: unknown }> = {}
  const allKeys = new Set([...Object.keys(before), ...Object.keys(after)])
  for (const key of allKeys) {
    if (JSON.stringify(before[key]) !== JSON.stringify(after[key])) {
      changes[key] = { old: before[key], new: after[key] }
    }
  }
  return changes
}
