import { auth, currentUser } from '@clerk/nextjs/server'
import { db } from './db'

export type UserRole = 'admin' | 'transaction_coordinator' | 'lead_generation'

export async function getCurrentUser() {
  const { userId } = await auth()
  if (!userId) throw new Error('Unauthenticated')

  const user = await currentUser()
  const role = ((user?.publicMetadata as { role?: string })?.role ?? 'lead_generation') as UserRole

  return { userId, role, clerkUser: user }
}

export async function requireRole(...roles: UserRole[]) {
  const { userId, role } = await getCurrentUser()
  if (!roles.includes(role)) {
    throw new Error(`Forbidden: requires one of [${roles.join(', ')}], got ${role}`)
  }
  return { userId, role }
}

export async function requireAssignment(clientId: string) {
  const { userId, role } = await getCurrentUser()
  if (role === 'admin') return { userId, role }

  const assignment = await db.clientAssignment.findUnique({
    where: { clientId_userId: { clientId, userId } },
  })
  if (!assignment) throw new Error('Forbidden: client not assigned to you')
  return { userId, role }
}

export async function canSeeClient(clientId: string): Promise<boolean> {
  const { userId, role } = await getCurrentUser()
  if (role === 'admin') return true

  const client = await db.client.findUnique({
    where: { id: clientId },
    select: { type: true, createdBy: true },
  })
  if (!client) return false

  if (role === 'lead_generation') return client.type === 'lead'

  const assignment = await db.clientAssignment.findUnique({
    where: { clientId_userId: { clientId, userId } },
  })
  return !!assignment
}
