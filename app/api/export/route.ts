import { NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { db } from '@/lib/db'

export async function GET() {
  const { userId } = await auth()
  if (!userId) return new NextResponse('Unauthorized', { status: 401 })

  const user = await db.user.findUnique({ where: { id: userId } })
  if (!user || user.role !== 'admin') {
    return new NextResponse('Admin required', { status: 403 })
  }

  const clients = await db.client.findMany({
    include: { financials: true, tasks: true, timelineEntries: true, scheduleEntries: true, documents: true },
    orderBy: { name: 'asc' },
  })

  const rows: string[] = [
    ['ID', 'Name', 'Phone', 'Address', 'Type', 'Heat', 'First Contact', 'Last Contact',
     'Revenue', 'Profit', 'Open Tasks', 'Notes'].join(',')
  ]

  for (const c of clients) {
    rows.push([
      c.id,
      `"${c.name.replace(/"/g, '""')}"`,
      c.phone ?? '',
      `"${(c.address ?? '').replace(/"/g, '""')}"`,
      c.type,
      c.heat,
      c.firstContact ?? '',
      c.lastContact ?? '',
      c.financials?.revenue ?? 0,
      c.financials?.profit ?? 0,
      c.tasks.filter(t => !t.done).length,
      `"${(c.notes ?? '').replace(/"/g, '""').substring(0, 200)}"`,
    ].join(','))
  }

  const csv = rows.join('\n')
  const date = new Date().toISOString().slice(0, 10)

  return new NextResponse(csv, {
    headers: {
      'Content-Type': 'text/csv',
      'Content-Disposition': `attachment; filename="yk-crm-export-${date}.csv"`,
    },
  })
}
