import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { db } from '@/lib/db'
import { logActivity } from '@/lib/activity'
import { todayLabel } from '@/lib/utils'
import type { ClientType, HeatStatus, ScheduleStatus, DocType } from '@prisma/client'

type OldClient = {
  id: number
  name: string
  phone?: string
  address?: string
  type: string
  heat: string
  firstContact?: string
  lastContact?: string
  notes?: string
  financials?: {
    revenue?: number
    laborCost?: number
    materialsCost?: number
    profit?: number
    extraRevenue?: number
    extraItems?: { label: string; amount: number }[]
    otherCosts?: { label: string; amount: number }[]
    budgetMin?: number
    budgetMax?: number
    commPct?: number
    kickbackPct?: number
    listPrice?: number
    listingCosts?: { label: string; amount: number }[]
    notes?: string
    label?: string
  }
  timeline?: { date: string; event: string }[]
  tasks?: { text: string; done: boolean; urgent: boolean; label?: string; labelColor?: string; labelBg?: string }[]
  schedule?: { date: string; label: string; status: string }[]
  documents?: { name: string; type: string; date?: string; notes?: string; fileName?: string }[]
}

const VALID_TYPES = ['contractor', 'seller', 'buyer', 'lead']
const VALID_HEATS = ['hot', 'warm', 'cold', 'active']
const VALID_SCHEDULE_STATUSES = ['upcoming', 'done', 'cancelled']
const VALID_DOC_TYPES = ['estimate', 'contract', 'change_order', 'invoice', 'listing', 'offer', 'addendum', 'plans', 'insurance', 'permit', 'other']

export async function POST(req: NextRequest) {
  const { userId } = await auth()
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const user = await db.user.findUnique({ where: { id: userId } })
  if (!user || user.role !== 'admin') {
    return NextResponse.json({ error: 'Admin access required' }, { status: 403 })
  }

  const { clients } = await req.json()
  if (!Array.isArray(clients)) {
    return NextResponse.json({ error: 'Expected an array of clients' }, { status: 400 })
  }

  let imported = 0
  let skipped = 0
  const errors: string[] = []
  const today = todayLabel()

  for (const raw of clients as OldClient[]) {
    try {
      if (!raw.name) { errors.push(`Client ${raw.id}: missing name`); continue }

      const type = (VALID_TYPES.includes(raw.type) ? raw.type : 'lead') as ClientType
      const heat = (VALID_HEATS.includes(raw.heat) ? raw.heat : 'warm') as HeatStatus

      const f = raw.financials ?? {}
      // Merge legacy extraRevenue into extraItems
      const extraItems = f.extraItems ?? (f.extraRevenue ? [{ label: 'Extra Work', amount: f.extraRevenue }] : [])

      const client = await db.client.create({
        data: {
          createdBy: userId,
          name: raw.name,
          phone: raw.phone ?? null,
          address: raw.address ?? null,
          type,
          heat,
          firstContact: raw.firstContact ?? today,
          lastContact: raw.lastContact ?? today,
          notes: raw.notes ?? null,
          financials: {
            create: {
              label: f.label ?? type,
              revenue: f.revenue ?? 0,
              laborCost: f.laborCost ?? 0,
              materialsCost: f.materialsCost ?? 0,
              profit: f.profit ?? 0,
              extraItems: extraItems.length ? extraItems : undefined,
              otherCosts: f.otherCosts?.length ? f.otherCosts : undefined,
              budgetMin: f.budgetMin ?? null,
              budgetMax: f.budgetMax ?? null,
              commPct: f.commPct ?? null,
              kickbackPct: f.kickbackPct ?? null,
              listPrice: f.listPrice ?? null,
              listingCosts: f.listingCosts?.length ? f.listingCosts : undefined,
              notes: f.notes ?? null,
              updatedBy: userId,
            },
          },
          timelineEntries: {
            create: (raw.timeline ?? []).map(t => ({
              dateLabel: t.date,
              eventText: t.event,
              createdBy: userId,
            })),
          },
          tasks: {
            create: (raw.tasks ?? []).map((t, pos) => ({
              text: t.text,
              done: t.done,
              urgent: t.urgent,
              label: t.label ?? null,
              labelColor: t.labelColor ?? null,
              labelBg: t.labelBg ?? null,
              position: pos,
              createdBy: userId,
              completedAt: t.done ? new Date() : null,
            })),
          },
          scheduleEntries: {
            create: (raw.schedule ?? []).map((s, pos) => ({
              dateLabel: s.date,
              label: s.label,
              status: (VALID_SCHEDULE_STATUSES.includes(s.status) ? s.status : 'upcoming') as ScheduleStatus,
              position: pos,
            })),
          },
          documents: {
            create: (raw.documents ?? [])
              .filter(d => !d.fileName || !('fileData' in d))
              .map(d => ({
                name: d.name,
                type: (VALID_DOC_TYPES.includes(d.type) ? d.type : 'other') as DocType,
                dateLabel: d.date ?? today,
                notes: d.notes ?? null,
                fileName: d.fileName ?? null,
                createdBy: userId,
              })),
          },
        },
      })

      await logActivity({
        userId,
        userName: user.name,
        clientId: client.id,
        action: 'bulk_import',
        entityType: 'client',
        entityId: client.id,
        changes: { name: { old: null, new: raw.name }, originalId: { old: null, new: raw.id } },
      })

      imported++
    } catch (err) {
      errors.push(`${raw.name ?? raw.id}: ${(err as Error).message}`)
    }
  }

  return NextResponse.json({ imported, skipped, errors })
}
