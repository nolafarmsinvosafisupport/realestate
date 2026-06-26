'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { addDocument, removeDocument } from '@/actions/documents'
import { todayLabel } from '@/lib/utils'
import type { Document, DocType } from '@prisma/client'

const DOC_ICONS: Record<DocType, string> = {
  estimate:     '📄',
  contract:     '📋',
  change_order: '🔄',
  invoice:      '💵',
  listing:      '🏡',
  offer:        '💼',
  addendum:     '📎',
  plans:        '📐',
  insurance:    '🛡',
  permit:       '🏛',
  other:        '📁',
}

const DOC_LABELS: Record<DocType, string> = {
  estimate:     'Estimate/Quote',
  contract:     'Contract/Agreement',
  change_order: 'Change Order',
  invoice:      'Invoice',
  listing:      'Listing Agreement',
  offer:        'Offer/Purchase Agreement',
  addendum:     'Addendum',
  plans:        'Plans/Blueprints',
  insurance:    'Insurance Doc',
  permit:       'Permit',
  other:        'Other',
}

type Props = { clientId: string; documents: Document[] }

export function DocumentsSection({ clientId, documents }: Props) {
  const router = useRouter()
  const [pending, startTransition] = useTransition()
  const [name, setName] = useState('')
  const [type, setType] = useState<DocType>('estimate')
  const [date, setDate] = useState('')
  const [notes, setNotes] = useState('')

  function handleAdd() {
    if (!name.trim()) return
    startTransition(async () => {
      await addDocument(clientId, {
        name: name.trim(),
        type,
        dateLabel: date || todayLabel(),
        notes: notes || undefined,
      })
      setName('')
      setDate('')
      setNotes('')
      router.refresh()
    })
  }

  function handleRemove(docId: string) {
    startTransition(async () => {
      await removeDocument(clientId, docId)
      router.refresh()
    })
  }

  return (
    <div>
      {/* Document list */}
      {documents.length === 0 && (
        <p className="text-xs mb-3" style={{ color: 'var(--muted)' }}>
          No documents yet. Add estimates, contracts, plans, and more below.
        </p>
      )}
      <div className="flex flex-col gap-2 mb-4">
        {documents.map(d => (
          <div key={d.id} className="flex gap-3 items-start rounded-lg px-3 py-2.5"
            style={{ background: 'var(--surface2)', border: '1px solid var(--border)' }}>
            <span className="text-lg flex-shrink-0 mt-0.5">{DOC_ICONS[d.type]}</span>
            <div className="flex-1 min-w-0">
              <div className="text-sm font-medium">{d.name}</div>
              <div className="text-[11px] mt-0.5 font-[family-name:var(--font-mono)]" style={{ color: 'var(--muted)' }}>
                {DOC_LABELS[d.type]} · {d.dateLabel || '—'}
              </div>
              {d.notes && <div className="text-xs mt-1" style={{ color: 'var(--label)' }}>{d.notes}</div>}
              {d.fileUrl && (
                <div className="mt-1.5">
                  <a href={d.fileUrl} download={d.fileName} target="_blank" rel="noreferrer"
                    className="inline-flex items-center gap-1 text-[11px] px-2.5 py-1 rounded border transition-colors"
                    style={{ borderColor: 'var(--border)', color: 'var(--blue)' }}>
                    ↓ Download {d.fileName}
                  </a>
                </div>
              )}
            </div>
            <button onClick={() => handleRemove(d.id)}
              className="text-xs px-2 py-1 rounded border flex-shrink-0 transition-colors"
              style={{ borderColor: 'rgba(255,77,106,0.3)', color: 'var(--red)' }}>
              ✕
            </button>
          </div>
        ))}
      </div>

      {/* Add form */}
      <div className="rounded-xl p-4 border" style={{ background: 'var(--surface2)', borderColor: 'var(--border)', borderStyle: 'dashed' }}>
        <div className="text-[10px] font-[family-name:var(--font-mono)] mb-3 uppercase tracking-wider" style={{ color: 'var(--muted)' }}>
          + ADD DOCUMENT
        </div>
        <div className="flex flex-wrap gap-2 mb-2">
          <input value={name} onChange={e => setName(e.target.value)} placeholder="Document name"
            className="flex-1 min-w-[160px] rounded-lg px-2.5 py-1.5 text-xs outline-none"
            style={{ background: 'var(--surface)', border: '1px solid var(--border)', color: 'var(--text)' }} />
          <select value={type} onChange={e => setType(e.target.value as DocType)}
            className="w-40 rounded-lg px-2.5 py-1.5 text-xs outline-none appearance-none cursor-pointer"
            style={{ background: 'var(--surface)', border: '1px solid var(--border)', color: 'var(--text)' }}>
            {(Object.keys(DOC_LABELS) as DocType[]).map(k => (
              <option key={k} value={k}>{DOC_ICONS[k]} {DOC_LABELS[k]}</option>
            ))}
          </select>
        </div>
        <div className="flex flex-wrap gap-2 mb-2">
          <input value={date} onChange={e => setDate(e.target.value)} placeholder="Date (e.g. Apr 12, 2026)"
            className="w-44 rounded-lg px-2.5 py-1.5 text-xs outline-none"
            style={{ background: 'var(--surface)', border: '1px solid var(--border)', color: 'var(--text)' }} />
          <input value={notes} onChange={e => setNotes(e.target.value)} placeholder="Notes (optional)"
            className="flex-1 rounded-lg px-2.5 py-1.5 text-xs outline-none"
            style={{ background: 'var(--surface)', border: '1px solid var(--border)', color: 'var(--text)' }} />
        </div>
        <div className="flex justify-end">
          <button onClick={handleAdd} disabled={pending || !name.trim()}
            className="px-4 py-1.5 rounded-lg text-xs font-medium disabled:opacity-50 hover:opacity-90"
            style={{ background: 'var(--accent)', color: '#000' }}>
            Add Document
          </button>
        </div>
      </div>
    </div>
  )
}
