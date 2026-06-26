'use client'

import Link from 'next/link'
import { usePathname, useSearchParams } from 'next/navigation'
import { UserButton } from '@clerk/nextjs'
import { cn } from '@/lib/utils'

type Props = {
  role: string
  counts?: { all: number; contractor: number; seller: number; buyer: number; lead: number }
}

const views = [
  { href: '/dashboard', label: 'Dashboard', icon: '⬛' },
  { href: '/clients', label: 'All Clients', icon: '🗂', countKey: 'all' },
]

const byType = [
  { href: '/clients?type=contractor', label: 'Contractor Jobs', icon: '🔨', countKey: 'contractor' },
  { href: '/clients?type=seller', label: 'Sellers', icon: '🏡', countKey: 'seller' },
  { href: '/clients?type=buyer', label: 'Buyers', icon: '🔑', countKey: 'buyer' },
  { href: '/clients?type=lead', label: 'Leads', icon: '💡', countKey: 'lead' },
]

const byHeat = [
  { href: '/clients?heat=hot', label: 'Hot Leads', icon: '🔥' },
  { href: '/clients?heat=warm', label: 'Warm', icon: '☀️' },
  { href: '/clients?heat=cold', label: 'Cold', icon: '🧊' },
]

export default function Sidebar({ role, counts }: Props) {
  const pathname = usePathname()
  const searchParams = useSearchParams()

  function isActive(href: string) {
    const [path, query] = href.split('?')
    if (pathname !== path) return false
    if (!query) return !searchParams.toString()
    const params = new URLSearchParams(query)
    for (const [k, v] of params.entries()) {
      if (searchParams.get(k) !== v) return false
    }
    return true
  }

  return (
    <aside className="w-[240px] min-w-[240px] flex flex-col border-r overflow-y-auto"
      style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
      {/* Logo */}
      <div className="px-5 py-6 border-b" style={{ borderColor: 'var(--border)' }}>
        <h1 className="font-[family-name:var(--font-head)] text-xl font-black" style={{ color: 'var(--accent)' }}>
          YK REALTY
        </h1>
        <p className="text-[10px] mt-0.5 font-[family-name:var(--font-mono)]" style={{ color: 'var(--muted)', letterSpacing: '1px' }}>
          CLIENT COMMAND CENTER
        </p>
      </div>

      {/* Views */}
      <Section label="Views">
        {views.map((v) => (
          <NavItem key={v.href} href={v.href} icon={v.icon} active={isActive(v.href)}
            count={v.countKey ? counts?.[v.countKey as keyof typeof counts] : undefined}>
            {v.label}
          </NavItem>
        ))}
      </Section>

      {/* By Type — lead gen only sees leads */}
      <Section label="By Type">
        {byType
          .filter(v => role === 'admin' || role === 'transaction_coordinator' || v.countKey === 'lead')
          .map((v) => (
            <NavItem key={v.href} href={v.href} icon={v.icon} active={isActive(v.href)}
              count={v.countKey ? counts?.[v.countKey as keyof typeof counts] : undefined}>
              {v.label}
            </NavItem>
          ))}
      </Section>

      {/* By Heat */}
      <Section label="By Heat">
        {byHeat.map((v) => (
          <NavItem key={v.href} href={v.href} icon={v.icon} active={isActive(v.href)}>
            {v.label}
          </NavItem>
        ))}
      </Section>

      {/* Admin section */}
      {role === 'admin' && (
        <Section label="Admin">
          <NavItem href="/admin/users" icon="👥" active={pathname === '/admin/users'}>
            Users & Roles
          </NavItem>
          <NavItem href="/admin/activity" icon="📋" active={pathname === '/admin/activity'}>
            Activity Log
          </NavItem>
          <NavItem href="/admin/import" icon="📥" active={pathname === '/admin/import'}>
            Import Data
          </NavItem>
        </Section>
      )}

      {/* Footer */}
      <div className="mt-auto p-3 border-t flex flex-col gap-2" style={{ borderColor: 'var(--border)' }}>
        <Link
          href="/clients?action=add"
          className="w-full text-center py-2 px-4 rounded-lg text-sm font-medium transition-colors"
          style={{ background: 'var(--accent)', color: '#000' }}
        >
          + Add Client
        </Link>
        <div className="flex items-center gap-2 px-2 py-1">
          <UserButton />
          <span className="text-xs truncate" style={{ color: 'var(--muted)' }}>
            {role.replace('_', ' ')}
          </span>
        </div>
      </div>
    </aside>
  )
}

function Section({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="px-3 py-4">
      <div className="text-[10px] px-2 mb-1.5 font-[family-name:var(--font-mono)] uppercase tracking-widest"
        style={{ color: 'var(--muted)' }}>
        {label}
      </div>
      {children}
    </div>
  )
}

function NavItem({
  href, icon, active, count, children,
}: {
  href: string; icon: string; active: boolean; count?: number; children: React.ReactNode
}) {
  return (
    <Link
      href={href}
      className={cn(
        'flex items-center gap-2.5 w-full px-3 py-2 rounded-lg text-[13px] mb-0.5 transition-all',
        active
          ? 'font-semibold'
          : 'hover:opacity-80'
      )}
      style={active
        ? { background: 'var(--accent)', color: '#000' }
        : { color: 'var(--label)' }
      }
    >
      <span className="text-sm w-5 text-center">{icon}</span>
      <span className="flex-1">{children}</span>
      {count !== undefined && (
        <span className="text-[11px] px-1.5 py-0.5 rounded-full font-[family-name:var(--font-mono)]"
          style={active
            ? { background: 'rgba(0,0,0,0.2)', color: '#000' }
            : { background: 'var(--surface2)', color: 'var(--muted)' }
          }>
          {count}
        </span>
      )}
    </Link>
  )
}
