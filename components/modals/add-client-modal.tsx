'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/actions/clients'
import { formatPhone } from '@/lib/utils'

type Props = { role: string; onClose: () => void }

export function AddClientModal({ role, onClose }: Props) {
  const router = useRouter()
  const [pending, startTransition] = useTransition()
  const [type, setType] = useState<'contractor' | 'seller' | 'buyer' | 'lead'>('contractor')
  const [phone, setPhone] = useState('')

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)
    startTransition(async () => {
      try {
        await createClient({
          name: fd.get('name') as string,
          phone: fd.get('phone') as string,
          address: fd.get('address') as string,
          type,
          heat: fd.get('heat') as 'hot' | 'warm' | 'cold' | 'active',
          firstContact: fd.get('firstContact') as string,
          notes: fd.get('notes') as string,
        })
        router.refresh()
        onClose()
      } catch (err) {
        alert((err as Error).message)
      }
    })
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center" style={{ background: 'rgba(0,0,0,0.75)' }}>
      <form
        onSubmit={handleSubmit}
        className="w-[540px] max-h-[85vh] overflow-y-auto rounded-2xl p-7"
        style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}
      >
        <h2 className="font-[family-name:var(--font-head)] text-xl font-black mb-5">Add New Client</h2>

        <div className="grid grid-cols-2 gap-3 mb-4">
          <Field label="Full Name *"><input name="name" required className={input} placeholder="e.g. John Smith" /></Field>
          <Field label="Phone">
            <input
              name="phone" value={phone}
              onChange={e => setPhone(formatPhone(e.target.value))}
              className={input} placeholder="(555) 000-0000"
            />
          </Field>
        </div>

        <div className="mb-4">
          <Field label="Address / Location">
            <input name="address" className={input} placeholder="Street address or city" />
          </Field>
        </div>

        <div className="grid grid-cols-2 gap-3 mb-4">
          <Field label="Client Type *">
            <select name="type" value={type} onChange={e => setType(e.target.value as typeof type)} className={select}>
              {(role === 'admin' || role === 'transaction_coordinator') && (
                <>
                  <option value="contractor">🔨 Contractor Job</option>
                  <option value="seller">🏡 Seller</option>
                  <option value="buyer">🔑 Buyer</option>
                </>
              )}
              <option value="lead">💡 Lead</option>
            </select>
          </Field>
          <Field label="Lead Temperature">
            <select name="heat" className={select}>
              <option value="hot">🔥 Hot</option>
              <option value="warm">☀️ Warm</option>
              <option value="cold">🧊 Cold</option>
              <option value="active">✅ Active</option>
            </select>
          </Field>
        </div>

        <div className="mb-4">
          <Field label="First Contact Date">
            <input name="firstContact" type="date" className={input} />
          </Field>
        </div>

        <div className="mb-5">
          <Field label="Notes">
            <textarea name="notes" className={`${input} resize-y min-h-[80px]`} placeholder="Any relevant info, conversations, context..." />
          </Field>
        </div>

        <div className="flex gap-2.5 justify-end">
          <button type="button" onClick={onClose} className={ghostBtn}>Cancel</button>
          <button type="submit" disabled={pending} className={primaryBtn}>
            {pending ? 'Saving…' : 'Save Client'}
          </button>
        </div>
      </form>
    </div>
  )
}

const input = 'w-full rounded-lg px-3 py-2.5 text-[13px] outline-none transition-colors [background:var(--surface2)] [border:1px_solid_var(--border)] [color:var(--text)] focus:[border-color:var(--accent)]'
const select = input + ' cursor-pointer appearance-none'
const primaryBtn = 'px-4 py-2 rounded-lg text-[13px] font-medium transition-opacity hover:opacity-90 disabled:opacity-50 [background:var(--accent)] text-black'
const ghostBtn = 'px-4 py-2 rounded-lg text-[13px] font-medium transition-colors [background:transparent] [border:1px_solid_var(--border)] [color:var(--label)] hover:[background:var(--surface2)] hover:[color:var(--text)]'

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-[11px] font-[family-name:var(--font-mono)] mb-1.5" style={{ color: 'var(--muted)' }}>
        {label}
      </label>
      {children}
    </div>
  )
}
