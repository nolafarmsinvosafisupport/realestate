import { notFound, redirect } from 'next/navigation'
import { db } from '@/lib/db'
import { getCurrentUser, canSeeClient } from '@/lib/auth'
import Topbar from '@/components/topbar'
import ClientDetailClient from './client-detail-client'

type Props = { params: Promise<{ id: string }> }

export default async function ClientDetailPage({ params }: Props) {
  const { id } = await params
  const { userId, role } = await getCurrentUser()

  const accessible = await canSeeClient(id)
  if (!accessible) redirect('/clients')

  const client = await db.client.findUnique({
    where: { id },
    include: {
      financials: true,
      tasks: { orderBy: [{ done: 'asc' }, { position: 'asc' }, { createdAt: 'desc' }] },
      timelineEntries: { orderBy: { createdAt: 'asc' } },
      scheduleEntries: { orderBy: [{ position: 'asc' }, { createdAt: 'asc' }] },
      documents: { orderBy: { createdAt: 'desc' } },
      assignments: true,
    },
  })

  if (!client) notFound()

  const canEditFinancials = role === 'admin'
  const isAdmin = role === 'admin'

  return (
    <div className="flex flex-col flex-1 overflow-hidden">
      <Topbar title={client.name} showAddButton={false} />
      <ClientDetailClient
        client={client as Parameters<typeof ClientDetailClient>[0]['client']}
        canEditFinancials={canEditFinancials}
        isAdmin={isAdmin}
        currentUserId={userId}
      />
    </div>
  )
}
