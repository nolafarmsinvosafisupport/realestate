import Link from 'next/link'

type Props = {
  title: string
  showAddButton?: boolean
}

export default function Topbar({ title, showAddButton = true }: Props) {
  const date = new Date().toLocaleDateString('en-US', {
    weekday: 'short', month: 'short', day: 'numeric', year: 'numeric',
  })

  return (
    <div className="flex items-center gap-4 px-7 min-h-16 border-b flex-shrink-0"
      style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
      <h2 className="font-[family-name:var(--font-head)] text-xl font-bold">{title}</h2>
      <div className="ml-auto flex items-center gap-3">
        <span className="text-xs font-[family-name:var(--font-mono)]" style={{ color: 'var(--muted)' }}>
          {date}
        </span>
        {showAddButton && (
          <Link
            href="/clients?action=add"
            className="px-4 py-2 rounded-lg text-[13px] font-medium transition-colors hover:opacity-90"
            style={{ background: 'var(--accent)', color: '#000' }}
          >
            + New Client
          </Link>
        )}
      </div>
    </div>
  )
}
