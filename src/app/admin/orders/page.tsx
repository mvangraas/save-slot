import Link from 'next/link'
import { Suspense } from 'react'
import { LoadingState } from '@/components/retro/LoadingState'
import { formatDateNl, formatPrice } from '@/lib/format'
import { getShopStore, requireAdmin } from '@/lib/shop'
import { orderStatusSchema } from '@/lib/shop/schemas'
import { ORDER_STATUSES, orderStatusLabel } from '@/lib/shop/types'

export const metadata = { title: 'Bestellingen' }

export default function AdminOrders(props: PageProps<'/admin/orders'>) {
  return (
    <Suspense fallback={<LoadingState />}>
      <Body {...props} />
    </Suspense>
  )
}

async function Body({ searchParams }: PageProps<'/admin/orders'>) {
  await requireAdmin('/admin/orders')
  const sp = await searchParams
  const status = orderStatusSchema.safeParse(sp.status)
  const orders = await getShopStore().listOrders({
    status: status.success ? status.data : undefined,
    limit: 200,
  })
  return (
    <div className="space-y-6">
      <h1 className="font-heading text-3xl leading-tight">Bestellingen</h1>
      <nav aria-label="Bestellingen filteren" className="flex flex-wrap gap-1">
        <Link
          href="/admin/orders"
          className="rounded-xl bg-surface-2 px-3 py-2 font-display text-xs uppercase"
        >
          Alle
        </Link>
        {ORDER_STATUSES.map((s) => (
          <Link
            key={s}
            href={`/admin/orders?status=${s}`}
            aria-current={status.success && status.data === s ? 'page' : undefined}
            className="rounded-xl bg-surface-2 px-3 py-2 font-display text-xs uppercase aria-[current=page]:bg-primary aria-[current=page]:text-on-primary"
          >
            {orderStatusLabel[s]}
          </Link>
        ))}
      </nav>
      {orders.length === 0 ? (
        <p className="text-fg-muted">Geen bestellingen.</p>
      ) : (
        <div className="overflow-x-auto" tabIndex={0} role="region" aria-label="Scrollbare tabel">
          <table className="w-full min-w-[40rem] text-left text-sm">
            <caption className="sr-only">Bestellingen</caption>
            <thead className="text-sm font-medium">
              <tr className="border-b border-line">
                <th scope="col" className="py-2 pr-3">
                  Bestelling
                </th>
                <th scope="col" className="py-2 pr-3">
                  Datum
                </th>
                <th scope="col" className="py-2 pr-3">
                  Klant
                </th>
                <th scope="col" className="py-2 pr-3">
                  Totaal
                </th>
                <th scope="col" className="py-2">
                  Status
                </th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id} className="border-b border-line/50">
                  <td className="py-2 pr-3">
                    <Link href={`/admin/orders/${o.id}`} className="font-mono underline">
                      {o.number}
                    </Link>
                    {o.needsAttention ? (
                      <span className="ml-2 bg-sticker px-1 text-xs text-ink">!</span>
                    ) : null}
                  </td>
                  <td className="py-2 pr-3">{formatDateNl(o.createdAt)}</td>
                  <td className="py-2 pr-3">{o.name}</td>
                  <td className="py-2 pr-3 font-mono">{formatPrice(o.totalCents)}</td>
                  <td className="py-2">{orderStatusLabel[o.status]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
