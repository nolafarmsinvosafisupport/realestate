'use server'

import { revalidatePath } from 'next/cache'
import { db } from '@/lib/db'
import { requireRole, getCurrentUser } from '@/lib/auth'
import { logActivity, diffObjects } from '@/lib/activity'
import { z } from 'zod'

const contractorSchema = z.object({
  revenue: z.number().default(0),
  laborCost: z.number().default(0),
  materialsCost: z.number().default(0),
  extraItems: z.array(z.object({ label: z.string(), amount: z.number() })).optional(),
  otherCosts: z.array(z.object({ label: z.string(), amount: z.number() })).optional(),
  notes: z.string().optional(),
})

const buyerSchema = z.object({
  budgetMin: z.number().default(0),
  budgetMax: z.number().default(0),
  commPct: z.number().default(2.5),
  kickbackPct: z.number().default(50),
  notes: z.string().optional(),
})

const sellerSchema = z.object({
  listPrice: z.number().default(0),
  commPct: z.number().default(1),
  listingCosts: z.array(z.object({ label: z.string(), amount: z.number() })).optional(),
  notes: z.string().optional(),
})

type FinancialPayload =
  | ({ type: 'contractor' } & z.infer<typeof contractorSchema>)
  | ({ type: 'buyer' } & z.infer<typeof buyerSchema>)
  | ({ type: 'seller' } & z.infer<typeof sellerSchema>)

export async function saveFinancials(clientId: string, payload: FinancialPayload) {
  const { userId } = await requireRole('admin')

  const existing = await db.financials.findUnique({ where: { clientId } })

  let updateData: Record<string, unknown> = { updatedBy: userId }

  if (payload.type === 'contractor') {
    const { revenue, laborCost, materialsCost, extraItems, otherCosts, notes } =
      contractorSchema.parse(payload)
    const extraTotal = (extraItems || []).reduce((s, e) => s + e.amount, 0)
    const otherTotal = (otherCosts || []).reduce((s, o) => s + o.amount, 0)
    const totalRevenue = revenue + extraTotal
    const totalCost = laborCost + materialsCost + otherTotal
    updateData = {
      ...updateData,
      revenue,
      laborCost,
      materialsCost,
      profit: totalRevenue - totalCost,
      extraItems: extraItems ?? null,
      otherCosts: otherCosts ?? null,
      notes: notes ?? null,
      label: 'Renovation / Contractor',
    }
  } else if (payload.type === 'buyer') {
    const { budgetMin, budgetMax, commPct, kickbackPct, notes } = buyerSchema.parse(payload)
    const midComm = ((budgetMin + budgetMax) / 2) * (commPct / 100)
    updateData = {
      ...updateData,
      budgetMin,
      budgetMax,
      commPct,
      kickbackPct,
      revenue: Math.round(midComm),
      profit: Math.round(midComm * (1 - kickbackPct / 100)),
      notes: notes ?? null,
      label: 'Buyer Representation',
    }
  } else if (payload.type === 'seller') {
    const { listPrice, commPct, listingCosts, notes } = sellerSchema.parse(payload)
    const comm = listPrice * (commPct / 100)
    const lcTotal = (listingCosts || []).reduce((s, l) => s + l.amount, 0)
    updateData = {
      ...updateData,
      listPrice,
      commPct,
      listingCosts: listingCosts ?? null,
      revenue: Math.round(comm),
      profit: Math.round(comm - lcTotal),
      notes: notes ?? null,
      label: `1% Listing — $${(listPrice / 1e6).toFixed(2)}M`,
    }
  }

  const updated = await db.financials.update({ where: { clientId }, data: updateData })

  if (existing) {
    const changes = diffObjects(
      existing as unknown as Record<string, unknown>,
      updated as unknown as Record<string, unknown>
    )
    if (Object.keys(changes).length > 0) {
      await logActivity({
        userId,
        userName: '',
        clientId,
        action: 'update_financials',
        entityType: 'financials',
        entityId: updated.id,
        changes,
      })
    }
  }

  revalidatePath(`/clients/${clientId}`)
  revalidatePath('/dashboard')
  return updated
}
