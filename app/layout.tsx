import type { Metadata } from 'next'
import { ClerkProvider } from '@clerk/nextjs'
import { DM_Mono, Syne, DM_Sans } from 'next/font/google'
import './globals.css'

const dmSans = DM_Sans({
  variable: '--font-body',
  subsets: ['latin'],
  weight: ['300', '400', '500'],
})

const syne = Syne({
  variable: '--font-head',
  subsets: ['latin'],
  weight: ['400', '600', '700', '800'],
})

const dmMono = DM_Mono({
  variable: '--font-mono',
  subsets: ['latin'],
  weight: ['400', '500'],
})

export const metadata: Metadata = {
  title: 'YK Realty CRM',
  description: 'Client Command Center',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <ClerkProvider>
      <html
        lang="en"
        className={`${dmSans.variable} ${syne.variable} ${dmMono.variable} h-full`}
      >
        <body className="h-full bg-[#0d0f14] text-[#e8eaf0] antialiased">{children}</body>
      </html>
    </ClerkProvider>
  )
}
