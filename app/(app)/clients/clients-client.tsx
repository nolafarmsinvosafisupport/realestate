'use client'

import { useState } from 'react'
import { ClientCard } from '@/components/client-card'
import { AddClientModal } from '@/components/modals/add-client-modal'
import type { Client, Financials, Task } from '@prisma/client'

type ClientWithRelations = Client & { financials: Financials | null; tasks: Task[] }

type Props = {
  clients: ClientWithRelations[]
  role: string
  counts: { all: number; contractor: number; seller: number; buyer: number; lead: number }
  showAddModal: boolean
}

export default function ClientsPageClient({ clients, role, counts, showAddModal }: Props) {
  const [search, setSearch] = useState('')
  const [addOpen, setAddOpen] = useState(showAddModal)

  const filtered = search
    ? clients.filter(c =>
        [c.name, c.address, c.type, c.heat, c.notes, c.phone]
          .join(' ')
          .toLowerCase()
          .includes(search.toLowerCase())
      )
    : clients

  return (
    <div className="flex-1 overflow-y-auto p-7">
      {/* Search bar */}
      <div className="flex gap-2.5 mb-5 flex-wrap">
        <div className="relative flex-1 min-w-[200px]">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm" style={{ color: 'var(--muted)' }}>🔍</span>
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search clients, addresses, notes..."
            className="w-full pl-9 pr-4 py-2.5 rounded-lg text-[13px] outline-none transition-colors"
            style={{
              background: 'var(--surface)',
              border: '1px solid var(--border)',
              color: 'var(--text)',
            }}
            onFocus={e => (e.currentTarget.style.borderColor = 'var(--accent)')}
            onBlur={e => (e.currentTarget.style.borderColor = 'var(--border)')}
          />
        </div>
        {(role === 'admin') && (
          <button
            onClick={() => setAddOpen(true)}
            className="px-4 py-2.5 rounded-lg text-[13px] font-medium transition-opacity hover:opacity-90"
            style={{ background: 'var(--accent)', color: '#000' }}
          >
            + Add Client
          </button>
        )}
      </div>

      {/* Cards grid */}
      {filtered.length > 0 ? (
        <div className="grid gap-4" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))' }}>
          {filtered.map(c => <ClientCard key={c.id} client={c} />)}
        </div>
      ) : (
        <div className="text-center py-16" style={{ color: 'var(--muted)' }}>
          <div className="text-4xl mb-3">😭</div>
          <p className="text-sm">{search ? 'No clients match your search.' : 'No clients in this view yet.'}</p>
        </div>
      )}

      {addOpen && (
        <AddClientModal role={role} onClose={() => setAddOpen(false)} />
      )}
    </div>
  )
}
