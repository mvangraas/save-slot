import type { Metadata } from 'next'
import Link from 'next/link'
import { Suspense } from 'react'
import { LoadingState } from '@/components/retro/LoadingState'
import { requireAdmin } from '@/lib/shop'

export const metadata: Metadata = {
  title: { default: 'Beheer', template: '%s · Beheer' },
  robots: { index: false },
}

const LINKS = [
  ['/admin', 'Dashboard'],
  ['/admin/products', 'Producten'],
  ['/admin/orders', 'Bestellingen'],
  ['/admin/customers', 'Klanten'],
  ['/admin/discounts', 'Kortingscodes'],
  ['/admin/repairs', 'Reparaties'],
  ['/admin/repair-prices', 'Reparatieprijzen'],
] as const

export default function AdminLayout({ children }: LayoutProps<'/admin'>) {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
        <p className="font-heading text-lg leading-tight">Beheer</p>
        <nav aria-label="Beheer" className="flex flex-wrap gap-1">
          {LINKS.map(([href, label]) => (
            <Link
              key={href}
              href={href}
              className="inline-flex min-h-10 items-center rounded-full border border-glass-border bg-surface px-4 text-sm text-fg-muted transition-colors hover:border-fg/25 hover:text-fg"
            >
              {label}
            </Link>
          ))}
        </nav>
      </div>
      <Suspense fallback={<LoadingState />}>
        <Gate>{children}</Gate>
      </Suspense>
    </div>
  )
}

/** Server-side check before anything in /admin renders (each action checks again). */
async function Gate({ children }: { children: React.ReactNode }) {
  await requireAdmin()
  return <>{children}</>
}
