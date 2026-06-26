export function fmt(n: number | null | undefined): string {
  if (!n) return '$0'
  return '$' + Number(n).toLocaleString('en-US')
}

export function formatPhone(raw: string): string {
  const digits = raw.replace(/\D/g, '').substring(0, 10)
  if (digits.length === 0) return ''
  let formatted = '(' + digits.substring(0, 3)
  if (digits.length >= 4) formatted += ') ' + digits.substring(3, 6)
  if (digits.length >= 7) formatted += '-' + digits.substring(6, 10)
  return formatted
}

export function getInitials(name: string): string {
  return name
    .split(' ')
    .map((w) => w[0])
    .join('')
    .substring(0, 2)
    .toUpperCase()
}

export function todayLabel(): string {
  return new Date().toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

export function cn(...classes: (string | undefined | false | null)[]): string {
  return classes.filter(Boolean).join(' ')
}
