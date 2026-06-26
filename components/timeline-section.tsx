'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { addTimelineEntry, updateTimelineEntry, deleteTimelineEntry } from '@/actions/timeline'
import { todayLabel } from '@/lib/utils'
import type { TimelineEntry } from '@prisma/client'

type Props = { clientId: string; entries: TimelineEntry[] }

export function TimelineSection({ clientId, entries }: Props) {
  const router = useRouter()
  const [pending, startTransition] = useTransition()
  const [newDate, setNewDate] = useState('')
  const [newText, setNewText] = useState('')

  function handleAdd() {
    if (!newText.trim()) return
    startTransition(async () => {
      await addTimelineEntry(clientId, { dateLabel: newDate || todayLabel(), eventText: newText.trim() })
      setNewDate('')
      setNewText('')
      router.refresh()
    })
  }

  return (
    <div>
      {/* Entries */}
      <div className="mb-4">
        {entries.map((e, i) => (
          <TimelineEntryRow key={e.id} entry={e} isLast={i === entries.length - 1}
            onSave={(date, text) => {
              startTransition(async () => {
                await updateTimelineEntry(clientId, e.id, { dateLabel: date, eventText: text })
                router.refresh()
              })
            }}
            onDelete={() => {
              startTransition(async () => {
                await deleteTimelineEntry(clientId, e.id)
                router.refresh()
              })
            }}
          />
        ))}
        {entries.length === 0 && <p className="text-xs py-1" style={{ color: 'var(--muted)' }}>No timeline entries yet.</p>}
      </div>

      {/* Add form */}
      <div className="rounded-xl p-4 border" style={{ background: 'var(--surface2)', borderColor: 'var(--border)' }}>
        <div className="text-[10px] font-[family-name:var(--font-mono)] mb-2 uppercase tracking-wider" style={{ color: 'var(--muted)' }}>
          + ADD TIMELINE ENTRY
        </div>
        <input
          value={newDate}
          onChange={e => setNewDate(e.target.value)}
          placeholder="Date (e.g. Apr 9, 2026)"
          className="w-full rounded-lg px-3 py-2 text-xs outline-none mb-2"
          style={{ background: 'var(--surface)', border: '1px solid var(--border)', color: 'var(--text)' }}
        />
        <textarea
          value={newText}
          onChange={e => setNewText(e.target.value)}
          placeholder="What happened? e.g. Called client, agreed on updated quote..."
          className="w-full rounded-lg p-2.5 text-[13px] outline-none resize-y min-h-[70px] leading-relaxed mb-2"
          style={{ background: 'var(--surface)', border: '1px solid var(--border)', color: 'var(--text)', fontFamily: 'var(--font-body)' }}
        />
        <div className="flex justify-end">
          <button onClick={handleAdd} disabled={pending || !newText.trim()}
            className="px-4 py-1.5 rounded-lg text-xs font-medium disabled:opacity-50 hover:opacity-90"
            style={{ background: 'var(--accent)', color: '#000' }}>
            Add Entry
          </button>
        </div>
      </div>
    </div>
  )
}

function TimelineEntryRow({
  entry, isLast, onSave, onDelete,
}: {
  entry: TimelineEntry
  isLast: boolean
  onSave: (date: string, text: string) => void
  onDelete: () => void
}) {
  const [date, setDate] = useState(entry.dateLabel)
  const [text, setText] = useState(entry.eventText)
  const dirty = date !== entry.dateLabel || text !== entry.eventText

  return (
    <div className="flex gap-3 mb-3.5">
      {/* Dot + line */}
      <div className="flex flex-col items-center flex-shrink-0 mt-2">
        <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: 'var(--accent)' }} />
        {!isLast && <div className="w-px flex-1 mt-1 mb-0" style={{ background: 'var(--border)', minHeight: '20px' }} />}
      </div>

      <div className="flex-1 flex flex-col gap-1.5">
        <div className="flex items-center gap-2">
          <input
            value={date}
            onChange={e => setDate(e.target.value)}
            className="w-36 rounded px-2 py-1 text-xs outline-none flex-shrink-0"
            style={{ background: 'var(--surface2)', border: '1px solid var(--border)', color: 'var(--muted)' }}
          />
          <div className="ml-auto flex gap-1.5">
            {dirty && (
              <button onClick={() => onSave(date, text)}
                className="px-2 py-1 rounded text-[11px] border"
                style={{ color: 'var(--green)', borderColor: 'rgba(46,204,138,0.3)' }}>
                Save
              </button>
            )}
            <button onClick={onDelete}
              className="px-2 py-1 rounded text-[11px] border"
              style={{ color: 'var(--red)', borderColor: 'rgba(255,77,106,0.3)' }}>
              Delete
            </button>
          </div>
        </div>
        <textarea
          value={text}
          onChange={e => setText(e.target.value)}
          rows={2}
          className="w-full rounded-lg p-2 text-[13px] outline-none resize-y leading-relaxed"
          style={{ background: 'var(--surface2)', border: '1px solid var(--border)', color: 'var(--text)', fontFamily: 'var(--font-body)' }}
          onInput={e => {
            const el = e.currentTarget
            el.style.height = 'auto'
            el.style.height = el.scrollHeight + 'px'
          }}
        />
      </div>
    </div>
  )
}
