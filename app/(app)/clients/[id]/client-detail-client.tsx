'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Avatar } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { TasksSection } from '@/components/tasks-section'
import { TimelineSection } from '@/components/timeline-section'
import { ScheduleSection } from '@/components/schedule-section'
import { DocumentsSection } from '@/components/documents-section'
import { FinancialsSection } from '@/components/financials-section'
import { EditClientModal } from '@/components/modals/edit-client-modal'
import { LogContactModal } from '@/components/modals/log-contact-modal'
import { deleteClient, updateClientNotes } from '@/actions/clients'
import type {
  Client, Financials, Task, TimelineEntry, ScheduleEntry, Document, ClientAssignment
} from '@prisma/client'

type FullClient = Client & {
  financials: Financials | null
  tasks: Task[]
  timelineEntries: TimelineEntry[]
  scheduleEntries: ScheduleEntry[]
  documents: Document[]
  assignments: ClientAssignment[]
}

type Props = {
  client: FullClient
  canEditFinancials: boolean
  isAdmin: boolean
  currentUserId: string
}

export default function ClientDetailClient({ client, canEditFinancials, isAdmin, currentUserId }: Props) {
  const router = useRouter()
  const [pending, startTransition] = useTransition()
  const [editOpen, setEditOpen] = useState(false)
  const [logOpen, setLogOpen] = useState(false)
  const [notes, setNotes] = useState(client.notes ?? '')
  const [activeTab, setActiveTab] = useState<'overview' | 'timeline' | 'documents'>('overview')

  function handleDelete() {
    if (!confirm(`Remove ${client.name}? This cannot be undone.`)) return
    startTransition(async () => {
      await deleteClient(client.id)
      router.push('/clients')
    })
  }

  function handleSaveNotes() {
    startTransition(async () => {
      await updateClientNotes(client.id, notes)
    })
  }

  return (
    <div className="flex-1 overflow-y-auto p-7 max-w-4xl">

      {/* Header card */}
      <div className="rounded-xl p-5 border mb-5" style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
        <div className="flex items-start gap-4 mb-4">
          <Avatar name={client.name} type={client.type} size={52} />
          <div className="flex-1 min-w-0">
            <h1 className="font-[family-name:var(--font-head)] text-2xl font-black">{client.name}</h1>
            <p className="text-sm mt-0.5" style={{ color: 'var(--muted)' }}>📍 {client.address || '—'}</p>
            <div className="flex flex-wrap gap-1.5 mt-2">
              <Badge variant="type">{client.type}</Badge>
              <Badge variant={client.heat}>{client.heat}</Badge>
            </div>
          </div>
        </div>

        {/* Action buttons */}
        <div className="flex flex-wrap gap-2 pt-4 border-t" style={{ borderColor: 'var(--border)' }}>
          {client.phone && (
            <>
              <a href={`tel:${client.phone}`} className={greenBtn}>📞 Call</a>
              <a href={`sms:${client.phone}`} className={ghostBtn}>💬 Text</a>
            </>
          )}
          <button onClick={() => setEditOpen(true)} className={primaryBtn}>✏️ Edit</button>
          <button onClick={() => setLogOpen(true)} className={ghostBtn}>📝 Log Contact</button>
          {isAdmin && (
            <button onClick={handleDelete} disabled={pending} className={dangerBtn}>🗑</button>
          )}
        </div>
      </div>

      {/* Contact info */}
      <div className="rounded-xl p-5 border mb-4" style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
        <SectionTitle>Contact Info</SectionTitle>
        <div className="grid grid-cols-2 gap-4">
          <InfoItem label="PHONE">{client.phone || <Muted>Not saved</Muted>}</InfoItem>
          <InfoItem label="FIRST CONTACT">{client.firstContact || '—'}</InfoItem>
          <InfoItem label="LAST CONTACT">{client.lastContact || '—'}</InfoItem>
          <InfoItem label="CLIENT TYPE">{client.financials?.label || client.type}</InfoItem>
        </div>
      </div>

      {/* Financials */}
      <div className="rounded-xl p-5 border mb-4" style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
        <SectionTitle>💰 Financials & Profit</SectionTitle>
        <FinancialsSection
          clientId={client.id}
          type={client.type}
          financials={client.financials}
          canEdit={canEditFinancials}
        />
      </div>

      {/* Schedule */}
      <div className="rounded-xl p-5 border mb-4" style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
        <SectionTitle>📅 Work Schedule</SectionTitle>
        <ScheduleSection clientId={client.id} entries={client.scheduleEntries} />
      </div>

      {/* Tasks */}
      <div className="rounded-xl p-5 border mb-4" style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
        <SectionTitle>✅ Tasks</SectionTitle>
        <TasksSection clientId={client.id} tasks={client.tasks} />
      </div>

      {/* Timeline */}
      <div className="rounded-xl p-5 border mb-4" style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
        <SectionTitle>📅 Timeline</SectionTitle>
        <TimelineSection clientId={client.id} entries={client.timelineEntries} />
      </div>

      {/* Documents */}
      <div className="rounded-xl p-5 border mb-4" style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
        <SectionTitle>📁 Documents</SectionTitle>
        <DocumentsSection clientId={client.id} documents={client.documents} />
      </div>

      {/* Notes */}
      <div className="rounded-xl p-5 border mb-4" style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
        <SectionTitle>📝 Notes</SectionTitle>
        <textarea
          value={notes}
          onChange={e => setNotes(e.target.value)}
          onBlur={handleSaveNotes}
          className="w-full rounded-lg p-3 text-[13px] outline-none resize-y min-h-[180px] leading-relaxed"
          style={{
            background: 'var(--surface2)',
            border: '1px solid var(--border)',
            color: 'var(--text)',
            fontFamily: 'var(--font-body)',
          }}
        />
        <div className="flex justify-end mt-2">
          <button onClick={handleSaveNotes} className={ghostBtn} style={{ fontSize: '12px', padding: '6px 14px' }}>
            Save Notes
          </button>
        </div>
      </div>

      {editOpen && <EditClientModal client={client} onClose={() => setEditOpen(false)} />}
      {logOpen && <LogContactModal clientId={client.id} onClose={() => setLogOpen(false)} />}
    </div>
  )
}

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-2 text-[11px] uppercase tracking-wider font-[family-name:var(--font-mono)] mb-3"
      style={{ color: 'var(--muted)' }}>
      {children}
      <div className="flex-1 h-px" style={{ background: 'var(--border)' }} />
    </div>
  )
}

function InfoItem({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="text-[11px] font-[family-name:var(--font-mono)] mb-0.5" style={{ color: 'var(--muted)' }}>{label}</div>
      <div className="text-sm">{children}</div>
    </div>
  )
}

function Muted({ children }: { children: React.ReactNode }) {
  return <span style={{ color: 'var(--muted)' }}>{children}</span>
}

const primaryBtn = 'px-3 py-1.5 rounded-lg text-xs font-medium transition-opacity hover:opacity-90 [background:var(--accent)] text-black'
const ghostBtn = 'px-3 py-1.5 rounded-lg text-xs font-medium transition-colors [background:transparent] [border:1px_solid_var(--border)] [color:var(--label)] hover:[background:var(--surface2)] hover:[color:var(--text)]'
const dangerBtn = 'px-3 py-1.5 rounded-lg text-xs font-medium transition-opacity hover:opacity-80 [background:var(--red)] text-white'
const greenBtn = 'px-3 py-1.5 rounded-lg text-xs font-medium transition-opacity hover:opacity-90 [background:var(--green)] text-black no-underline'
