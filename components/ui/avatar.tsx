import { getInitials } from '@/lib/utils'

const typeStyles: Record<string, { bg: string; color: string }> = {
  contractor: { bg: 'rgba(224,92,42,0.15)',  color: '#e05c2a' },
  seller:     { bg: 'rgba(46,204,138,0.15)', color: '#2ecc8a' },
  buyer:      { bg: 'rgba(74,158,255,0.15)', color: '#4a9eff' },
  lead:       { bg: 'rgba(155,109,255,0.15)',color: '#9b6dff' },
}

export function Avatar({ name, type, size = 42 }: { name: string; type: string; size?: number }) {
  const s = typeStyles[type] ?? typeStyles.lead
  return (
    <div
      className="rounded-[10px] flex items-center justify-center font-[family-name:var(--font-head)] font-black flex-shrink-0"
      style={{ width: size, height: size, fontSize: size * 0.4, background: s.bg, color: s.color }}
    >
      {getInitials(name)}
    </div>
  )
}
