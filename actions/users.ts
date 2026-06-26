'use server'

import { revalidatePath } from 'next/cache'
import { db } from '@/lib/db'
import { requireRole } from '@/lib/auth'
import { logActivity } from '@/lib/activity'
import { Role } from '@prisma/client'

export async function syncUser(clerkId: string, email: string, name: string) {
  await db.user.upsert({
    where: { id: clerkId },
    create: { id: clerkId, email, name, role: 'lead_generation' },
    update: { email, name, lastLogin: new Date() },
  })
}

export async function setUserRole(targetUserId: string, newRole: Role) {
  const { userId } = await requireRole('admin')

  const user = await db.user.findUniqueOrThrow({ where: { id: targetUserId } })
  const oldRole = user.role

  await db.user.update({ where: { id: targetUserId }, data: { role: newRole } })

  await logActivity({
    userId,
    userName: '',
    action: 'change_role',
    entityType: 'user',
    entityId: targetUserId,
    changes: { role: { old: oldRole, new: newRole } },
  })

  revalidatePath('/admin/users')
}

export async function getAllUsers() {
  await requireRole('admin')
  return db.user.findMany({ orderBy: { createdAt: 'asc' } })
}
