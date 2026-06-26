'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { addScheduleEntry, updateScheduleEntry, deleteScheduleEntry } from '@/actions/schedule'
import type { ScheduleEntry, ScheduleStatus } from '@prisma/client'

type Props = { clientId: string; entries: ScheduleEntry[] }

const statusIcon: Record<ScheduleStatus, string> = {
  upcoming:  '🗓',
  done:      '✅',
  cancelled: '❌',
}

const statusColor: Record<ScheduleStatus, string> = {
  upcoming:  'var(--accent)',
  done:      'var(--green)',
  cancelled: 'var(--red)',
}

export function ScheduleSection({ clientId, entries }: Props) {
  const router = useRouter()
  const [pending, startTransition] = useTransition()
  const [newDate, setNewDate] = useState('')
  const [newLabel, setNewLabel] = useState('')
  const [newStatus, setNewStatus] = useState<ScheduleStatus>('upcoming')

  function handleAdd() {
    startTransition(async () => {
      await addScheduleEntry(clientId, {
        dateLabel: newDate || '—',
        label: newLabel || 'Entry',
        status: newStatus,
      })
      setNewDate('')
      setNewLabel('')
      router.refresh()
    })
  }

  function handleSave(entry: ScheduleEntry, date: string, label: string, status: ScheduleStatus) {
    startTransition(async () => {
      await updateScheduleEntry(clientId, entry.id, { dateLabel: date, label, status })
      router.refresh()
    })
  }

  function handleDelete(entryId: string) {
    startTransition(async () => {
      await deleteScheduleEntry(clientId, entryId)
      router.refresh()
    })
  }

  return (
    <div>
      {/* Entries */}
      {entries.map(e => (
        <EntryRow
          key={e.id}
          entry={e}
          onSave={(date, label, status) => handleSave(e, date, label, status)}
          onDelete={() => handleDelete(e.id)}
        />
      ))}
      {entries.length === 0 && <p className="text-xs mb-2.5" style={{ color: 'var(--muted)' }}>No schedule entries yet.</p>}

      {/* Add row */}
      <div className="flex flex-wrap gap-2 mt-2.5 items-center">
        <input value={newDate} onChange={e => setNewDate(e.target.value)} placeholder="Date (e.g. Apr 15)"
          className="rounded-lg px-2.5 py-1.5 text-xs outline-none w-32"
          style={{ background: 'var(--surface2)', border: '1px solid var(--border)', color: 'var(--text)' }} />
        <input value={newLabel} onChange={e => setNewLabel(e.target.value)} placeholder="Label (e.g. Day 4)"
          className="rounded-lg px-2.5 py-1.5 text-xs outline-none w-28"
          style={{ background: 'var(--surface2)', border: '1px solid var(--border)', color: 'var(--text)' }} />
        <select value={newStatus} onChange={e => setNewStatus(e.target.value as ScheduleStatus)}
          className="rounded-lg px-2.5 py-1.5 text-xs outline-none w-28 appearance-none cursor-pointer"
          style={{ background: 'var(--surface2)', border: '1px solid var(--border)', color: 'var(--text)' }}>
          <option value="upcoming">🗓 Upcoming</option>
          <option value="done">✅ Done</option>
          <option value="cancelled">❌ Cancelled</option>
        </select>
        <button onClick={handleAdd} disabled={pending}
          className="px-3 py-1.5 rounded-lg text-xs border transition-colors disabled:opacity-50"
          style={{ borderColor: 'var(--border)', color: 'var(--label)' }}>
          + Add
        </button>
      </div>
    </div>
  )
}

function EntryRow({
  entry, onSave, onDelete,
}: {
  entry: ScheduleEntry
  onSave: (date: string, label: string, status: ScheduleStatus) => void
  onDelete: () => void
}) {
  const [date, setDate] = useState(entry.dateLabel)
  const [label, setLabel] = useState(entry.label)
  const [status, setStatus] = useState<ScheduleStatus>(entry.status)

  return (
    <div className="flex items-center gap-2 mb-1.5">
      <span className="text-sm">{statusIcon[entry.status]}</span>
      <input value={date} onChange={e => setDate(e.target.value)}
        className="rounded px-2 py-1 text-xs outline-none w-28"
        style={{ background: 'var(--surface2)', border: '1px solid var(--border)', color: statusColor[status] }} />
      <input value={label} onChange={e => setLabel(e.target.value)}
        className="flex-1 rounded px-2 py-1 text-xs outline-none"
        style={{ background: 'var(--surface2)', border: '1px solid var(--border)', color: 'var(--text)' }} />
      <select value={status} onChange={e => setStatus(e.target.value as ScheduleStatus)}
        className="rounded px-2 py-1 text-xs outline-none w-28 appearance-none cursor-pointer"
        style={{ background: 'var(--surface2)', border: '1px solid var(--border)', color: 'var(--text)' }}>
        <option value="upcoming">🗓 Upcoming</option>
        <option value="done">✅ Done</option>
        <option value="cancelled">❌ Cancelled</option>
      </select>
      <button onClick={() => onSave(date, label, status)} title="Save"
        className="text-sm px-1" style={{ color: 'var(--green)' }}>✓</button>
      <button onClick={onDelete} title="Remove"
        className="text-base px-1" style={{ color: 'var(--red)' }}>×</button>
    </div>
  )
}
