import { db } from '@/lib/db'
import { getCurrentUser } from '@/lib/auth'
import Topbar from '@/components/topbar'
import { ClientCard } from '@/components/client-card'
import ClientsPageClient from './clients-client'
import type { ClientType, HeatStatus } from '@prisma/client'

type Props = {
  searchParams: Promise<{ type?: string; heat?: string; action?: string }>
}

export default async function ClientsPage({ searchParams }: Props) {
  const params = await searchParams
  const { userId, role } = await getCurrentUser()

  const where: Record<string, unknown> = {}

  // Role filtering
  if (role === 'lead_generation') {
    where.type = 'lead'
  } else if (role === 'transaction_coordinator') {
    where.assignments = { some: { userId } }
  }

  // URL filter overrides (admin/TC only for non-lead types)
  if (params.type && (role === 'admin' || role === 'transaction_coordinator' || params.type === 'lead')) {
    where.type = params.type as ClientType
  }
  if (params.heat) {
    where.heat = params.heat as HeatStatus
  }

  const clients = await db.client.findMany({
    where,
    include: { financials: true, tasks: true },
    orderBy: { updatedAt: 'desc' },
  })

  const counts = {
    all:        await db.client.count({ where: role === 'admin' ? {} : role === 'transaction_coordinator' ? { assignments: { some: { userId } } } : { type: 'lead' } }),
    contractor: await db.client.count({ where: { ...( role !== 'admin' ? { assignments: { some: { userId } } } : {}), type: 'contractor' } }),
    seller:     await db.client.count({ where: { ...( role !== 'admin' ? { assignments: { some: { userId } } } : {}), type: 'seller' } }),
    buyer:      await db.client.count({ where: { ...( role !== 'admin' ? { assignments: { some: { userId } } } : {}), type: 'buyer' } }),
    lead:       await db.client.count({ where: { ...( role !== 'admin' ? { assignments: { some: { userId } } } : {}), type: 'lead' } }),
  }

  const viewTitle = params.type
    ? { contractor: 'Contractor Jobs', seller: 'Sellers', buyer: 'Buyers', lead: 'Leads' }[params.type] ?? 'Clients'
    : params.heat
    ? { hot: '🔥 Hot Leads', warm: '☀️ Warm Leads', cold: '🧊 Cold Leads' }[params.heat] ?? 'Clients'
    : 'All Clients'

  return (
    <div className="flex flex-col flex-1 overflow-hidden">
      <Topbar title={viewTitle} />
      <ClientsPageClient
        clients={clients as Parameters<typeof ClientsPageClient>[0]['clients']}
        role={role}
        counts={counts}
        showAddModal={params.action === 'add'}
      />
    </div>
  )
}
