import Link from 'next/link'
import { Avatar } from './ui/avatar'
import { Badge } from './ui/badge'
import { fmt } from '@/lib/utils'
import type { Client, Financials, Task } from '@prisma/client'

type ClientWithRelations = Client & {
  financials: Financials | null
  tasks: Task[]
}

export function ClientCard({ client }: { client: ClientWithRelations }) {
  const urgentCount = client.tasks.filter(t => t.urgent && !t.done).length
  const openTasks = client.tasks.filter(t => !t.done).length

  return (
    <Link
      href={`/clients/${client.id}`}
      className="block rounded-xl p-5 border transition-all hover:border-[#f0a500] hover:-translate-y-0.5 hover:shadow-[0_8px_32px_rgba(0,0,0,0.3)] relative overflow-hidden"
      style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}
    >
      {/* Type accent stripe */}
      <TypeStripe type={client.type} />

      {/* Header */}
      <div className="flex items-start gap-3 mb-3.5">
        <Avatar name={client.name} type={client.type} />
        <div className="flex-1 min-w-0">
          <div className="font-[family-name:var(--font-head)] font-bold text-base truncate">{client.name}</div>
          <div className="text-xs mt-0.5 truncate" style={{ color: 'var(--muted)' }}>📍 {client.address || '—'}</div>
          <div className="flex flex-wrap gap-1.5 mt-1.5">
            <Badge variant="type">{client.type}</Badge>
            <Badge variant={client.heat}>{client.heat}</Badge>
            {urgentCount > 0 && (
              <Badge variant="hot">⚡ {urgentCount} urgent</Badge>
            )}
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="flex gap-3 pt-3.5 border-t" style={{ borderColor: 'var(--border)' }}>
        <Stat label="REVENUE" value={client.financials?.revenue ? fmt(client.financials.revenue) : 'TBD'} color="var(--accent)" />
        <Stat label="PROFIT"  value={client.financials?.profit  ? fmt(client.financials.profit)  : 'TBD'} color="var(--green)" />
        <Stat label="TASKS"   value={`${openTasks} open`} color={urgentCount > 0 ? 'var(--accent)' : undefined} />
      </div>

      {/* Last contact */}
      <div className="flex items-center gap-1.5 mt-2.5 text-[11px]" style={{ color: 'var(--muted)' }}>
        <span>🕐</span>
        <span>Last contact: {client.lastContact || client.firstContact || '—'}</span>
      </div>
    </Link>
  )
}

function TypeStripe({ type }: { type: string }) {
  const colors: Record<string, string> = {
    contractor: '#e05c2a',
    seller:     '#2ecc8a',
    buyer:      '#4a9eff',
    lead:       '#9b6dff',
  }
  return (
    <div className="absolute left-0 top-0 bottom-0 w-[3px] rounded-l-xl"
      style={{ background: colors[type] ?? colors.lead }} />
  )
}

function Stat({ label, value, color }: { label: string; value: string; color?: string }) {
  return (
    <div className="flex-1">
      <div className="text-[10px] font-[family-name:var(--font-mono)] mb-0.5" style={{ color: 'var(--muted)' }}>{label}</div>
      <div className="text-sm font-[family-name:var(--font-mono)] font-medium" style={{ color: color ?? 'var(--text)' }}>{value}</div>
    </div>
  )
}
