import { db } from '@/lib/db'
import { getCurrentUser } from '@/lib/auth'
import { fmt } from '@/lib/utils'
import Topbar from '@/components/topbar'
import Link from 'next/link'

export default async function DashboardPage() {
  const { userId, role } = await getCurrentUser()

  // Admin sees all; TC sees assigned; LG sees leads
  let clients
  if (role === 'admin') {
    clients = await db.client.findMany({
      include: { financials: true, tasks: true, assignments: true },
      orderBy: { updatedAt: 'desc' },
    })
  } else if (role === 'transaction_coordinator') {
    clients = await db.client.findMany({
      where: { assignments: { some: { userId } } },
      include: { financials: true, tasks: true, assignments: true },
      orderBy: { updatedAt: 'desc' },
    })
  } else {
    clients = await db.client.findMany({
      where: { type: 'lead' },
      include: { financials: true, tasks: true, assignments: true },
      orderBy: { updatedAt: 'desc' },
    })
  }

  const totalPipeline = clients.reduce((s, c) => s + (c.financials?.revenue ?? 0), 0)
  const totalProfit = clients.reduce((s, c) => s + (c.financials?.profit ?? 0), 0)
  const activeJobs = clients.filter(c => c.type === 'contractor' && c.heat === 'active').length
  const urgentTasks = clients.reduce(
    (s, c) => s + c.tasks.filter(t => t.urgent && !t.done).length, 0
  )

  const urgentItems = clients.flatMap(c =>
    c.tasks.filter(t => t.urgent && !t.done).map(t => ({ task: t, client: c }))
  )

  return (
    <div className="flex flex-col flex-1 overflow-hidden">
      <Topbar title="Dashboard" />
      <div className="flex-1 overflow-y-auto p-7">

        {/* KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 mb-6">
          <KpiCard label="TOTAL PIPELINE" value={fmt(totalPipeline)} sub={`Across ${clients.length} clients`} color="var(--accent)" />
          <KpiCard label="EST. TOTAL PROFIT" value={fmt(totalProfit)} sub="Net after costs" color="var(--green)" />
          <KpiCard label="ACTIVE JOBS" value={String(activeJobs)} sub="Contractor / on-site" color="var(--blue)" />
          <KpiCard label="URGENT TASKS" value={String(urgentTasks)} sub="Need action now" color="var(--red)" />
        </div>

        {/* Urgency banner */}
        {urgentTasks > 0 && (
          <div className="flex items-center gap-3 p-4 rounded-xl mb-5 text-sm"
            style={{ background: 'linear-gradient(135deg, rgba(255,77,106,0.1), rgba(224,92,42,0.1))', border: '1px solid rgba(255,77,106,0.3)' }}>
            <span className="text-lg">🚨</span>
            <div>
              <div className="font-semibold mb-0.5">You have {urgentTasks} urgent task{urgentTasks > 1 ? 's' : ''} across your clients</div>
              <div className="text-xs" style={{ color: 'var(--muted)' }}>Click any item below to open the client</div>
            </div>
          </div>
        )}

        {/* Pipeline Overview */}
        <Section title="📊 Full Pipeline Overview">
          <div className="grid gap-1 text-[10px] font-[family-name:var(--font-mono)] uppercase tracking-wider pb-2 mb-1"
            style={{ gridTemplateColumns: '1.5fr 1fr 1fr 1fr 1fr', color: 'var(--muted)', borderBottom: '1px solid var(--border)' }}>
            <div>Client</div><div>Type</div><div>Revenue</div><div>Est. Profit</div><div>Status</div>
          </div>
          {clients.map(c => (
            <Link key={c.id} href={`/clients/${c.id}`}
              className="grid items-center gap-3 py-2.5 text-sm hover:opacity-80 transition-opacity"
              style={{ gridTemplateColumns: '1.5fr 1fr 1fr 1fr 1fr', borderBottom: '1px solid var(--border)' }}>
              <div className="font-medium truncate">{c.name}</div>
              <div><Badge type="type">{c.type}</Badge></div>
              <div className="font-[family-name:var(--font-mono)]" style={{ color: 'var(--accent)' }}>
                {c.financials?.revenue ? fmt(c.financials.revenue) : <span style={{ color: 'var(--muted)' }}>TBD</span>}
              </div>
              <div className="font-[family-name:var(--font-mono)]" style={{ color: 'var(--green)' }}>
                {c.financials?.profit ? fmt(c.financials.profit) : <span style={{ color: 'var(--muted)' }}>TBD</span>}
              </div>
              <div><Badge type={c.heat}>{c.heat}</Badge></div>
            </Link>
          ))}
          {clients.length === 0 && <EmptyState>No clients yet — add your first client.</EmptyState>}
        </Section>

        {/* Urgent Actions */}
        <Section title="⚡ Urgent Actions">
          {urgentItems.map(({ task, client }) => (
            <Link key={task.id} href={`/clients/${client.id}`}
              className="flex items-center gap-3 py-2.5 text-sm hover:opacity-80 transition-opacity"
              style={{ borderBottom: '1px solid var(--border)' }}>
              <span className="text-base">🔴</span>
              <div>
                <div className="font-medium">{task.text}</div>
                <div className="text-xs mt-0.5" style={{ color: 'var(--muted)' }}>
                  → {client.name} · {client.type}
                </div>
              </div>
            </Link>
          ))}
          {urgentItems.length === 0 && <EmptyState>No urgent tasks — great job!</EmptyState>}
        </Section>

      </div>
    </div>
  )
}

function KpiCard({ label, value, sub, color }: { label: string; value: string; sub: string; color: string }) {
  return (
    <div className="rounded-xl p-5 border" style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
      <div className="text-[11px] font-[family-name:var(--font-mono)] mb-1.5" style={{ color: 'var(--muted)' }}>{label}</div>
      <div className="text-3xl font-[family-name:var(--font-mono)] font-medium" style={{ color }}>{value}</div>
      <div className="text-[11px] mt-1" style={{ color: 'var(--muted)' }}>{sub}</div>
    </div>
  )
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-xl p-5 border mb-5" style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
      <div className="font-[family-name:var(--font-head)] font-bold text-[15px] mb-4">{title}</div>
      {children}
    </div>
  )
}

function Badge({ type, children }: { type: string; children: React.ReactNode }) {
  const styles: Record<string, { bg: string; color: string }> = {
    hot:    { bg: 'rgba(255,77,106,0.15)',  color: '#ff4d6a' },
    warm:   { bg: 'rgba(240,165,0,0.15)',   color: '#f0a500' },
    cold:   { bg: 'rgba(74,158,255,0.15)',  color: '#4a9eff' },
    active: { bg: 'rgba(46,204,138,0.15)',  color: '#2ecc8a' },
    type:   { bg: 'var(--surface2)',        color: 'var(--label)' },
    contractor: { bg: 'var(--surface2)', color: 'var(--label)' },
    seller: { bg: 'var(--surface2)', color: 'var(--label)' },
    buyer:  { bg: 'var(--surface2)', color: 'var(--label)' },
    lead:   { bg: 'var(--surface2)', color: 'var(--label)' },
  }
  const s = styles[type] ?? styles.type
  return (
    <span className="px-2 py-0.5 rounded-full text-[10px] font-[family-name:var(--font-mono)] font-medium uppercase tracking-wide"
      style={{ background: s.bg, color: s.color }}>
      {children}
    </span>
  )
}

function EmptyState({ children }: { children: React.ReactNode }) {
  return <div className="py-3 text-sm" style={{ color: 'var(--muted)' }}>{children}</div>
}
