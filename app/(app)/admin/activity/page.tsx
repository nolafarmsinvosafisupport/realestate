import { db } from '@/lib/db'
import { requireRole } from '@/lib/auth'
import Topbar from '@/components/topbar'
import Link from 'next/link'

const ACTION_LABELS: Record<string, string> = {
  create_client:    '✅ Created client',
  update_client:    '✏️ Updated client',
  delete_client:    '🗑 Deleted client',
  update_financials:'💰 Updated financials',
  add_task:         '✅ Added task',
  complete_task:    '☑️ Completed task',
  reopen_task:      '↩️ Reopened task',
  add_timeline:     '📅 Added timeline entry',
  add_document:     '📁 Added document',
  remove_document:  '🗑 Removed document',
  update_notes:     '📝 Updated notes',
  assign_client:    '👤 Assigned client',
  change_role:      '👑 Changed role',
  bulk_import:      '📥 Bulk imported',
}

type Props = { searchParams: Promise<{ user?: string; action?: string }> }

export default async function ActivityPage({ searchParams }: Props) {
  await requireRole('admin')
  const params = await searchParams

  const where: Record<string, unknown> = {}
  if (params.user) where.userId = params.user
  if (params.action) where.action = params.action

  const logs = await db.activityLog.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    take: 200,
    include: { client: { select: { id: true, name: true } } },
  })

  const users = await db.user.findMany({ select: { id: true, name: true } })

  return (
    <div className="flex flex-col flex-1 overflow-hidden">
      <Topbar title="Activity Log" showAddButton={false} />
      <div className="flex-1 overflow-y-auto p-7">

        {/* Filters */}
        <div className="flex gap-2 mb-5 flex-wrap">
          <FilterLink href="/admin/activity" active={!params.user && !params.action}>All Activity</FilterLink>
          {users.map(u => (
            <FilterLink key={u.id} href={`/admin/activity?user=${u.id}`} active={params.user === u.id}>
              {u.name}
            </FilterLink>
          ))}
        </div>

        <div className="rounded-xl border overflow-hidden" style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
          <div className="grid text-[10px] font-[family-name:var(--font-mono)] uppercase tracking-wider px-5 py-3 border-b"
            style={{ gridTemplateColumns: '1.5fr 2fr 2fr 1fr', color: 'var(--muted)', borderColor: 'var(--border)' }}>
            <div>When</div><div>Who</div><div>What</div><div>Client</div>
          </div>

          {logs.map(log => (
            <div key={log.id} className="grid items-start px-5 py-3 border-b text-sm hover:opacity-80"
              style={{ gridTemplateColumns: '1.5fr 2fr 2fr 1fr', borderColor: 'var(--border)' }}>
              <div className="text-xs font-[family-name:var(--font-mono)]" style={{ color: 'var(--muted)' }}>
                {new Date(log.createdAt).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
              </div>
              <div className="truncate">{log.userName}</div>
              <div>
                <div>{ACTION_LABELS[log.action] ?? log.action}</div>
                {log.changes && Object.keys(log.changes as object).length > 0 && (
                  <div className="text-[11px] mt-1 font-[family-name:var(--font-mono)]" style={{ color: 'var(--muted)' }}>
                    {Object.entries(log.changes as Record<string, { old: unknown; new: unknown }>)
                      .slice(0, 3)
                      .map(([k, v]) => `${k}: ${JSON.stringify(v.old)} → ${JSON.stringify(v.new)}`)
                      .join(' · ')}
                  </div>
                )}
              </div>
              <div className="truncate">
                {log.client ? (
                  <Link href={`/clients/${log.client.id}`} className="hover:underline" style={{ color: 'var(--blue)' }}>
                    {log.client.name}
                  </Link>
                ) : '—'}
              </div>
            </div>
          ))}

          {logs.length === 0 && (
            <div className="px-5 py-8 text-sm text-center" style={{ color: 'var(--muted)' }}>No activity yet.</div>
          )}
        </div>
      </div>
    </div>
  )
}

function FilterLink({ href, active, children }: { href: string; active: boolean; children: React.ReactNode }) {
  return (
    <Link href={href}
      className="px-3 py-1.5 rounded-full text-xs border transition-colors"
      style={active
        ? { background: 'var(--accent)', color: '#000', borderColor: 'var(--accent)' }
        : { background: 'transparent', color: 'var(--label)', borderColor: 'var(--border)' }
      }>
      {children}
    </Link>
  )
}
