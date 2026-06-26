type BadgeVariant = 'hot' | 'warm' | 'cold' | 'active' | 'type' | 'pending'

const styles: Record<BadgeVariant, { bg: string; color: string }> = {
  hot:     { bg: 'rgba(255,77,106,0.15)',  color: '#ff4d6a' },
  warm:    { bg: 'rgba(240,165,0,0.15)',   color: '#f0a500' },
  cold:    { bg: 'rgba(74,158,255,0.15)',  color: '#4a9eff' },
  active:  { bg: 'rgba(46,204,138,0.15)',  color: '#2ecc8a' },
  type:    { bg: 'var(--surface2)',        color: 'var(--label)' },
  pending: { bg: 'rgba(155,109,255,0.15)', color: '#9b6dff' },
}

export function Badge({ variant = 'type', children }: { variant?: BadgeVariant | string; children: React.ReactNode }) {
  const s = styles[variant as BadgeVariant] ?? styles.type
  return (
    <span
      className="px-2 py-0.5 rounded-full text-[10px] font-[family-name:var(--font-mono)] font-medium uppercase tracking-wide"
      style={{ background: s.bg, color: s.color }}
    >
      {children}
    </span>
  )
}
