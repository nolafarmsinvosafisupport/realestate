'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { updateClient } from '@/actions/clients'
import { formatPhone } from '@/lib/utils'
import type { Client, ClientType, HeatStatus } from '@prisma/client'

type Props = { client: Client; onClose: () => void }

export function EditClientModal({ client, onClose }: Props) {
  const router = useRouter()
  const [pending, startTransition] = useTransition()
  const [phone, setPhone] = useState(client.phone ?? '')

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)
    startTransition(async () => {
      try {
        await updateClient(client.id, {
          name: fd.get('name') as string,
          phone: fd.get('phone') as string,
          address: fd.get('address') as string,
          type: fd.get('type') as ClientType,
          heat: fd.get('heat') as HeatStatus,
          firstContact: fd.get('firstContact') as string,
          lastContact: fd.get('lastContact') as string,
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
        <h2 className="font-[family-name:var(--font-head)] text-xl font-black mb-5">✏️ Edit Client</h2>

        <div className="grid grid-cols-2 gap-3 mb-4">
          <Field label="Full Name *">
            <input name="name" required defaultValue={client.name} className={inp} />
          </Field>
          <Field label="Phone">
            <input name="phone" value={phone}
              onChange={e => setPhone(formatPhone(e.target.value))}
              className={inp} placeholder="(555) 000-0000" />
          </Field>
        </div>

        <div className="mb-4">
          <Field label="Address / Location">
            <input name="address" defaultValue={client.address ?? ''} className={inp} />
          </Field>
        </div>

        <div className="grid grid-cols-2 gap-3 mb-4">
          <Field label="Client Type">
            <select name="type" defaultValue={client.type} className={sel}>
              <option value="contractor">🔨 Contractor Job</option>
              <option value="seller">🏡 Seller</option>
              <option value="buyer">🔑 Buyer</option>
              <option value="lead">💡 Lead</option>
            </select>
          </Field>
          <Field label="Lead Temperature">
            <select name="heat" defaultValue={client.heat} className={sel}>
              <option value="hot">🔥 Hot</option>
              <option value="warm">☀️ Warm</option>
              <option value="cold">🧊 Cold</option>
              <option value="active">✅ Active</option>
            </select>
          </Field>
        </div>

        <div className="grid grid-cols-2 gap-3 mb-5">
          <Field label="First Contact">
            <input name="firstContact" defaultValue={client.firstContact ?? ''} className={inp} placeholder="e.g. Jan 10, 2025" />
          </Field>
          <Field label="Last Contact">
            <input name="lastContact" defaultValue={client.lastContact ?? ''} className={inp} placeholder="e.g. Apr 3, 2025" />
          </Field>
        </div>

        <div className="flex gap-2.5 justify-end">
          <button type="button" onClick={onClose} className={ghost}>Cancel</button>
          <button type="submit" disabled={pending} className={primary}>
            {pending ? 'Saving…' : 'Save Changes'}
          </button>
        </div>
      </form>
    </div>
  )
}

const inp = 'w-full rounded-lg px-3 py-2.5 text-[13px] outline-none transition-colors [background:var(--surface2)] [border:1px_solid_var(--border)] [color:var(--text)] focus:[border-color:var(--accent)]'
const sel = inp + ' cursor-pointer appearance-none'
const primary = 'px-4 py-2 rounded-lg text-[13px] font-medium transition-opacity hover:opacity-90 disabled:opacity-50 [background:var(--accent)] text-black'
const ghost = 'px-4 py-2 rounded-lg text-[13px] font-medium [background:transparent] [border:1px_solid_var(--border)] [color:var(--label)] hover:[background:var(--surface2)]'

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-[11px] font-[family-name:var(--font-mono)] mb-1.5" style={{ color: 'var(--muted)' }}>{label}</label>
      {children}
    </div>
  )
}
