import Link from 'next/link'
import { Suspense } from 'react'
import { LoadingState } from '@/components/retro/LoadingState'
import { formatDateNl, formatPrice } from '@/lib/format'
import { getShopStore, requireAdmin } from '@/lib/shop'
import { checkoutAvailability, repairAvailability } from '@/lib/shop/availability'
import { orderStatusLabel, repairStatusLabel } from '@/lib/shop/types'

export default function AdminDashboard() {
  return (
    <Suspense fallback={<LoadingState />}>
      <Dashboard />
    </Suspense>
  )
}

async function Dashboard() {
  await requireAdmin('/admin')
  const store = getShopStore()
  const [orders, repairs, products] = await Promise.all([
    store.listOrders({ limit: 8 }),
    store.listRepairs({ open: true, limit: 8 }),
    store.listProducts({ sort: 'newest', page: 1, pageSize: 200 }, { includeInactive: true }),
  ])
  const checkout = checkoutAvailability()
  const repairsOpen = repairAvailability()
  const lowStock = products.items.filter((p) => p.active && p.stock <= 1)
  const attention = orders.filter((o) => o.needsAttention)

  return (
    <div className="space-y-8">
      <h1 className="font-heading text-3xl leading-tight">Dashboard</h1>

      <section
        aria-labelledby="setup-title"
        className="space-y-2 rounded-2xl border border-glass-border bg-surface p-5"
      >
        <h2 id="setup-title" className="font-heading text-lg">
          Inrichting
        </h2>
        <p>
          Afrekenen: <strong>{checkout.open ? 'open' : 'gesloten'}</strong>
          {checkout.missing.length ? ` — ontbreekt: ${checkout.missing.join(', ')}` : ''}
        </p>
        <p>
          Reparatieaanvragen: <strong>{repairsOpen.open ? 'open' : 'gesloten'}</strong>
          {repairsOpen.missing.length ? ` — ontbreekt: ${repairsOpen.missing.join(', ')}` : ''}
        </p>
        <p className="text-xs text-fg-muted">
          Zie docs/SHOP_SETUP.md voor wat je nog moet instellen.
        </p>
      </section>

      <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {(
          [
            ['Producten', products.total],
            ['Weinig voorraad', lowStock.length],
            ['Open reparaties', repairs.length],
            ['Aandacht nodig', attention.length],
          ] as const
        ).map(([k, v]) => (
          <div key={k} className="rounded-2xl border border-glass-border bg-surface p-4">
            <dt className="text-xs text-fg-muted">{k}</dt>
            <dd className="mt-1 font-heading text-2xl leading-tight">{v}</dd>
          </div>
        ))}
      </dl>

      <div className="grid gap-6 lg:grid-cols-2">
        <section aria-labelledby="recent-orders" className="space-y-3">
          <h2 id="recent-orders" className="font-heading text-lg">
            Recente bestellingen
          </h2>
          {orders.length === 0 ? (
            <p className="text-sm text-fg-muted">Nog geen bestellingen.</p>
          ) : (
            <ul className="space-y-2">
              {orders.map((o) => (
                <li
                  key={o.id}
                  className="flex flex-wrap justify-between gap-2 rounded-2xl border border-glass-border bg-surface p-3 text-sm"
                >
                  <Link href={`/admin/orders/${o.id}`} className="font-mono underline">
                    {o.number}
                  </Link>
                  <span>{orderStatusLabel[o.status]}</span>
                  <span className="font-mono">{formatPrice(o.totalCents)}</span>
                  <span className="text-fg-muted">{formatDateNl(o.createdAt)}</span>
                  {o.needsAttention ? (
                    <span className="w-full bg-sticker px-2 text-ink">{o.needsAttention}</span>
                  ) : null}
                </li>
              ))}
            </ul>
          )}
        </section>
        <section aria-labelledby="open-repairs" className="space-y-3">
          <h2 id="open-repairs" className="font-heading text-lg">
            Open reparaties
          </h2>
          {repairs.length === 0 ? (
            <p className="text-sm text-fg-muted">Geen open reparaties.</p>
          ) : (
            <ul className="space-y-2">
              {repairs.map((r) => (
                <li
                  key={r.id}
                  className="flex flex-wrap justify-between gap-2 rounded-2xl border border-glass-border bg-surface p-3 text-sm"
                >
                  <Link href={`/admin/repairs/${r.id}`} className="font-mono underline">
                    {r.number}
                  </Link>
                  <span>{r.deviceName}</span>
                  <span>{repairStatusLabel[r.status]}</span>
                  <span className="text-fg-muted">{formatDateNl(r.createdAt)}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  )
}
