'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { saveFinancials } from '@/actions/financials'
import { fmt } from '@/lib/utils'
import type { Financials } from '@prisma/client'

type LineItem = { label: string; amount: number }

type Props = {
  clientId: string
  type: string
  financials: Financials | null
  canEdit: boolean
}

export function FinancialsSection({ clientId, type, financials: f, canEdit }: Props) {
  const router = useRouter()
  const [pending, startTransition] = useTransition()
  const [saved, setSaved] = useState(false)

  // --- Contractor state ---
  const [revenue, setRevenue] = useState(f?.revenue ?? 0)
  const [laborCost, setLaborCost] = useState(f?.laborCost ?? 0)
  const [materialsCost, setMaterialsCost] = useState(f?.materialsCost ?? 0)
  const [extraItems, setExtraItems] = useState<LineItem[]>((f?.extraItems as LineItem[]) ?? [])
  const [otherCosts, setOtherCosts] = useState<LineItem[]>((f?.otherCosts as LineItem[]) ?? [])
  const [finNotes, setFinNotes] = useState(f?.notes ?? '')

  // --- Buyer state ---
  const [budgetMin, setBudgetMin] = useState(f?.budgetMin ?? 0)
  const [budgetMax, setBudgetMax] = useState(f?.budgetMax ?? 0)
  const [commPct, setCommPct] = useState(f?.commPct ?? 2.5)
  const [kickbackPct, setKickbackPct] = useState(f?.kickbackPct ?? 50)

  // --- Seller state ---
  const [listPrice, setListPrice] = useState(f?.listPrice ?? 0)
  const [sellerCommPct, setSellerCommPct] = useState(f?.commPct ?? 1)
  const [listingCosts, setListingCosts] = useState<LineItem[]>((f?.listingCosts as LineItem[]) ?? [])

  // Derived calcs
  const contractorNet = revenue + extraItems.reduce((s,e)=>s+e.amount,0) - laborCost - materialsCost - otherCosts.reduce((s,o)=>s+o.amount,0)
  const buyerCommLow = budgetMin * commPct / 100, buyerCommHigh = budgetMax * commPct / 100
  const buyerNetLow = buyerCommLow * (1 - kickbackPct/100), buyerNetHigh = buyerCommHigh * (1 - kickbackPct/100)
  const sellerComm = listPrice * sellerCommPct / 100
  const sellerNet = sellerComm - listingCosts.reduce((s,l)=>s+l.amount,0)

  function handleSave() {
    startTransition(async () => {
      if (type === 'contractor') {
        await saveFinancials(clientId, { type: 'contractor', revenue, laborCost, materialsCost, extraItems, otherCosts, notes: finNotes })
      } else if (type === 'buyer') {
        await saveFinancials(clientId, { type: 'buyer', budgetMin, budgetMax, commPct, kickbackPct, notes: finNotes })
      } else if (type === 'seller') {
        await saveFinancials(clientId, { type: 'seller', listPrice, commPct: sellerCommPct, listingCosts, notes: finNotes })
      }
      setSaved(true)
      setTimeout(() => setSaved(false), 2000)
      router.refresh()
    })
  }

  if (!canEdit) {
    return (
      <div className="rounded-xl p-4" style={{ background: 'var(--surface2)', border: '1px solid var(--border)' }}>
        <div className="grid grid-cols-3 gap-4">
          <FinVal label="REVENUE" value={fmt(f?.revenue)} color="var(--accent)" />
          <FinVal label="PROFIT"  value={fmt(f?.profit)}  color="var(--green)" />
          <FinVal label="TYPE"    value={f?.label ?? type} />
        </div>
        <div className="text-xs mt-2" style={{ color: 'var(--muted)' }}>
          Full financial editing is restricted to Admin.
        </div>
      </div>
    )
  }

  return (
    <div className="rounded-xl p-4" style={{ background: 'var(--surface2)', border: '1px solid var(--border)' }}>
      {type === 'contractor' && (
        <>
          <FinRow label="Base Quote / Revenue">
            <NumInput value={revenue} onChange={setRevenue} />
          </FinRow>
          {extraItems.map((e, i) => (
            <FinRow key={i} label={
              <input value={e.label} onChange={ev => setExtraItems(items => items.map((it, j) => j===i ? {...it, label: ev.target.value} : it))}
                className="text-[11px] outline-none bg-transparent w-full" style={{ color: 'var(--muted)' }} />
            }>
              <div className="flex gap-1 items-center">
                <NumInput value={e.amount} onChange={v => setExtraItems(items => items.map((it, j) => j===i ? {...it, amount: v} : it))} />
                <button onClick={() => setExtraItems(items => items.filter((_,j)=>j!==i))} className="text-sm" style={{ color: 'var(--red)' }}>×</button>
              </div>
            </FinRow>
          ))}
          <AddBtn onClick={() => setExtraItems(v => [...v, { label: 'Extra Item', amount: 0 }])}>+ Add Revenue Item</AddBtn>
          <Divider />
          <FinRow label={<strong>Total Revenue</strong>}>
            <span className="font-[family-name:var(--font-mono)] text-base font-medium" style={{ color: 'var(--accent)' }}>
              {fmt(revenue + extraItems.reduce((s,e)=>s+e.amount,0))}
            </span>
          </FinRow>
          <FinRow label="Labor Cost"><NumInput value={laborCost} onChange={setLaborCost} /></FinRow>
          <FinRow label="Materials / Supplies"><NumInput value={materialsCost} onChange={setMaterialsCost} /></FinRow>
          {otherCosts.map((o, i) => (
            <FinRow key={i} label={
              <input value={o.label} onChange={ev => setOtherCosts(items => items.map((it, j) => j===i ? {...it, label: ev.target.value} : it))}
                className="text-[11px] outline-none bg-transparent w-full" style={{ color: 'var(--muted)' }} />
            }>
              <div className="flex gap-1 items-center">
                <NumInput value={o.amount} onChange={v => setOtherCosts(items => items.map((it, j) => j===i ? {...it, amount: v} : it))} />
                <button onClick={() => setOtherCosts(items => items.filter((_,j)=>j!==i))} className="text-sm" style={{ color: 'var(--red)' }}>×</button>
              </div>
            </FinRow>
          ))}
          <AddBtn onClick={() => setOtherCosts(v => [...v, { label: 'Other Cost', amount: 0 }])}>+ Add Cost Item</AddBtn>
          <Divider />
          <FinRow label={<strong>Net Profit</strong>}>
            <span className="font-[family-name:var(--font-mono)] text-base font-semibold" style={{ color: contractorNet >= 0 ? 'var(--green)' : 'var(--red)' }}>
              {fmt(contractorNet)}
            </span>
          </FinRow>
        </>
      )}

      {type === 'buyer' && (
        <>
          <FinRow label="Budget Min ($)"><NumInput value={budgetMin} onChange={setBudgetMin} /></FinRow>
          <FinRow label="Budget Max ($)"><NumInput value={budgetMax} onChange={setBudgetMax} /></FinRow>
          <FinRow label="Commission % (buyer agent)"><NumInput value={commPct} onChange={setCommPct} step={0.1} /></FinRow>
          <FinRow label="Total Commission Range">
            <span className="font-[family-name:var(--font-mono)] text-sm" style={{ color: 'var(--blue)' }}>
              {fmt(buyerCommLow)} – {fmt(buyerCommHigh)}
            </span>
          </FinRow>
          <FinRow label="Kickback / Referral %"><NumInput value={kickbackPct} onChange={setKickbackPct} step={1} /></FinRow>
          <Divider />
          <FinRow label={<strong>Your Est. Net Range</strong>}>
            <span className="font-[family-name:var(--font-mono)] text-base font-semibold" style={{ color: 'var(--green)' }}>
              {fmt(buyerNetLow)} – {fmt(buyerNetHigh)}
            </span>
          </FinRow>
        </>
      )}

      {type === 'seller' && (
        <>
          <FinRow label="Listing Price ($)"><NumInput value={listPrice} onChange={setListPrice} /></FinRow>
          <FinRow label="Your Commission %"><NumInput value={sellerCommPct} onChange={setSellerCommPct} step={0.1} /></FinRow>
          <FinRow label="Commission $ Amount">
            <span className="font-[family-name:var(--font-mono)] text-sm" style={{ color: 'var(--blue)' }}>{fmt(sellerComm)}</span>
          </FinRow>
          {listingCosts.map((l, i) => (
            <FinRow key={i} label={
              <input value={l.label} onChange={ev => setListingCosts(items => items.map((it,j)=>j===i?{...it,label:ev.target.value}:it))}
                className="text-[11px] outline-none bg-transparent w-full" style={{ color: 'var(--muted)' }} />
            }>
              <div className="flex gap-1 items-center">
                <NumInput value={l.amount} onChange={v => setListingCosts(items => items.map((it,j)=>j===i?{...it,amount:v}:it))} />
                <button onClick={() => setListingCosts(items => items.filter((_,j)=>j!==i))} className="text-sm" style={{ color: 'var(--red)' }}>×</button>
              </div>
            </FinRow>
          ))}
          <AddBtn onClick={() => setListingCosts(v => [...v, { label: 'Photos / Marketing', amount: 0 }])}>+ Add Cost</AddBtn>
          <FinRow label="Total Costs">
            <span className="font-[family-name:var(--font-mono)] text-sm" style={{ color: 'var(--red)' }}>
              -{fmt(listingCosts.reduce((s,l)=>s+l.amount,0))}
            </span>
          </FinRow>
          <Divider />
          <FinRow label={<strong>Est. Net to You</strong>}>
            <span className="font-[family-name:var(--font-mono)] text-base font-semibold" style={{ color: sellerNet >= 0 ? 'var(--green)' : 'var(--red)' }}>
              {fmt(sellerNet)}
            </span>
          </FinRow>
        </>
      )}

      {type === 'lead' && (
        <p className="text-sm" style={{ color: 'var(--muted)' }}>
          Convert this lead to a seller, buyer, or contractor to track financials.
        </p>
      )}

      {type !== 'lead' && (
        <>
          <div className="mt-3">
            <div className="text-[10px] font-[family-name:var(--font-mono)] mb-1" style={{ color: 'var(--muted)' }}>FINANCIAL NOTES</div>
            <textarea value={finNotes} onChange={e => setFinNotes(e.target.value)}
              className="w-full rounded-lg px-2.5 py-2 text-xs outline-none resize-y min-h-[56px] leading-relaxed"
              style={{ background: 'var(--surface)', border: '1px solid var(--border)', color: 'var(--text)', fontFamily: 'var(--font-body)' }}
              placeholder="e.g. Grace agreed to $3,700. Extra work TBD pricing." />
          </div>
          <div className="flex justify-end mt-3">
            <button onClick={handleSave} disabled={pending}
              className="px-4 py-1.5 rounded-lg text-xs font-medium disabled:opacity-50 hover:opacity-90"
              style={{ background: 'var(--accent)', color: '#000' }}>
              {pending ? 'Saving…' : saved ? 'Saved ✓' : 'Save Financials'}
            </button>
          </div>
        </>
      )}
    </div>
  )
}

function FinRow({ label, children }: { label: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="flex items-center py-1.5 border-b" style={{ borderColor: 'var(--border)' }}>
      <div className="text-[11px] font-[family-name:var(--font-mono)] w-[45%] flex-shrink-0" style={{ color: 'var(--muted)' }}>{label}</div>
      <div className="flex-1">{children}</div>
    </div>
  )
}

function NumInput({ value, onChange, step = 1 }: { value: number; onChange: (v: number) => void; step?: number }) {
  return (
    <input
      type="number"
      value={value}
      step={step}
      onChange={e => onChange(Number(e.target.value))}
      className="w-full rounded px-2 py-1 text-xs font-[family-name:var(--font-mono)] outline-none transition-colors"
      style={{ background: 'var(--surface)', border: '1px solid transparent', color: 'var(--text)' }}
      onFocus={e => (e.currentTarget.style.borderColor = 'var(--accent)')}
      onBlur={e => (e.currentTarget.style.borderColor = 'transparent')}
    />
  )
}

function FinVal({ label, value, color }: { label: string; value: string | number; color?: string }) {
  return (
    <div>
      <div className="text-[10px] font-[family-name:var(--font-mono)] mb-1" style={{ color: 'var(--muted)' }}>{label}</div>
      <div className="text-lg font-[family-name:var(--font-mono)] font-medium" style={{ color: color ?? 'var(--text)' }}>{value}</div>
    </div>
  )
}

function Divider() {
  return <div className="h-px my-1" style={{ background: 'var(--border)' }} />
}

function AddBtn({ children, onClick }: { children: React.ReactNode; onClick: () => void }) {
  return (
    <button onClick={onClick}
      className="text-[11px] px-2.5 py-1 rounded-lg mt-1 mb-2 border transition-colors"
      style={{ borderColor: 'var(--border)', color: 'var(--label)' }}>
      {children}
    </button>
  )
}
