'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { addTimelineEntry } from '@/actions/timeline'
import { todayLabel } from '@/lib/utils'

type Props = { clientId: string; onClose: () => void }

export function LogContactModal({ clientId, onClose }: Props) {
  const router = useRouter()
  const [pending, startTransition] = useTransition()
  const [text, setText] = useState('')
  const [date, setDate] = useState('')

  function handleSave() {
    if (!text.trim()) return
    startTransition(async () => {
      await addTimelineEntry(clientId, {
        dateLabel: date.trim() || todayLabel(),
        eventText: text.trim(),
      })
      router.refresh()
      onClose()
    })
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center" style={{ background: 'rgba(0,0,0,0.75)' }}>
      <div className="w-[460px] rounded-2xl p-7" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
        <h2 className="font-[family-name:var(--font-head)] text-lg font-black mb-4">📝 Log Contact</h2>

        <div className="mb-3">
          <label className="block text-[11px] font-[family-name:var(--font-mono)] mb-1.5" style={{ color: 'var(--muted)' }}>
            What happened?
          </label>
          <textarea
            value={text}
            onChange={e => setText(e.target.value)}
            autoFocus
            className="w-full rounded-lg px-3 py-2.5 text-[13px] outline-none resize-y min-h-[90px] leading-relaxed"
            style={{ background: 'var(--surface2)', border: '1px solid var(--border)', color: 'var(--text)', fontFamily: 'var(--font-body)' }}
            placeholder="e.g. Called client — discussed updated quote, she agreed to extra work. Scheduling Apr 9–12."
          />
        </div>

        <div className="mb-5">
          <label className="block text-[11px] font-[family-name:var(--font-mono)] mb-1.5" style={{ color: 'var(--muted)' }}>
            Date (leave blank for today)
          </label>
          <input
            value={date}
            onChange={e => setDate(e.target.value)}
            placeholder="e.g. Apr 9, 2025"
            className="w-full rounded-lg px-3 py-2.5 text-[13px] outline-none"
            style={{ background: 'var(--surface2)', border: '1px solid var(--border)', color: 'var(--text)' }}
          />
        </div>

        <div className="flex gap-2.5 justify-end">
          <button onClick={onClose} className="px-4 py-2 rounded-lg text-[13px] font-medium [border:1px_solid_var(--border)] [color:var(--label)] hover:[background:var(--surface2)]">
            Cancel
          </button>
          <button onClick={handleSave} disabled={pending || !text.trim()}
            className="px-4 py-2 rounded-lg text-[13px] font-medium disabled:opacity-50 hover:opacity-90 [background:var(--accent)] text-black">
            {pending ? 'Saving…' : 'Save Entry'}
          </button>
        </div>
      </div>
    </div>
  )
}
