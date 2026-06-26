'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { setUserRole } from '@/actions/users'
import type { User, Role } from '@prisma/client'

const ROLE_LABELS: Record<Role, string> = {
  admin:                  '👑 Admin',
  transaction_coordinator:'📋 Transaction Coordinator',
  lead_generation:        '💡 Lead Generation',
}

export default function UsersClient({ users }: { users: User[] }) {
  return (
    <div className="flex-1 overflow-y-auto p-7">
      <div className="rounded-xl border overflow-hidden" style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
        <div className="grid text-[10px] font-[family-name:var(--font-mono)] uppercase tracking-wider px-5 py-3 border-b"
          style={{ gridTemplateColumns: '2fr 2fr 1.5fr', color: 'var(--muted)', borderColor: 'var(--border)' }}>
          <div>User</div>
          <div>Email</div>
          <div>Role</div>
        </div>
        {users.map(u => <UserRow key={u.id} user={u} />)}
        {users.length === 0 && (
          <div className="px-5 py-6 text-sm" style={{ color: 'var(--muted)' }}>
            No users yet. Team members will appear here after their first sign-in.
          </div>
        )}
      </div>
      <div className="mt-4 text-xs" style={{ color: 'var(--muted)' }}>
        💡 Roles are updated immediately. Users will see the new permissions on their next page load.
      </div>
    </div>
  )
}

function UserRow({ user }: { user: User }) {
  const router = useRouter()
  const [pending, startTransition] = useTransition()

  function handleRoleChange(newRole: Role) {
    startTransition(async () => {
      await setUserRole(user.id, newRole)
      router.refresh()
    })
  }

  return (
    <div className="grid items-center px-5 py-3 border-b text-sm"
      style={{ gridTemplateColumns: '2fr 2fr 1.5fr', borderColor: 'var(--border)' }}>
      <div className="font-medium truncate">{user.name}</div>
      <div className="truncate" style={{ color: 'var(--muted)' }}>{user.email}</div>
      <div>
        <select
          value={user.role}
          onChange={e => handleRoleChange(e.target.value as Role)}
          disabled={pending}
          className="rounded-lg px-2.5 py-1.5 text-xs outline-none appearance-none cursor-pointer w-full disabled:opacity-50"
          style={{ background: 'var(--surface2)', border: '1px solid var(--border)', color: 'var(--text)' }}
        >
          <option value="admin">👑 Admin</option>
          <option value="transaction_coordinator">📋 Transaction Coordinator</option>
          <option value="lead_generation">💡 Lead Generation</option>
        </select>
      </div>
    </div>
  )
}
