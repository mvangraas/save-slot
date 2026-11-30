import { notFound } from 'next/navigation'
import { Suspense } from 'react'
import { setOrderStatusAction } from '@/app/actions/admin'
import { inputCls } from '@/components/forms/fieldStyles'
import { LoadingState } from '@/components/retro/LoadingState'
import { PixelButton } from '@/components/retro/PixelButton'
import { formatDateNl, formatPrice } from '@/lib/format'
import { getShopStore, requireAdmin } from '@/lib/shop'
import { orderStatusLabel, type OrderStatus } from '@/lib/shop/types'

export const metadata = { title: 'Bestelling' }

/** Statuses an admin may set by hand. "Paid" only ever comes from Mollie. */
const MANUAL: OrderStatus[] = ['processing', 'shipped', 'completed', 'cancelled']

export default function AdminOrder(props: PageProps<'/admin/orders/[id]'>) {
  return (
    <Suspense fallback={<LoadingState />}>
      <Body {...props} />
    </Suspense>
  )
}

async function Body({ params }: PageProps<'/admin/orders/[id]'>) {
  const { id } = await params
  await requireAdmin(`/admin/orders/${id}`)
  const o = await getShopStore().getOrder(id)
  if (!o) notFound()
  return (
    <div className="space-y-6">
      <h1 className="font-heading text-3xl leading-tight">Bestelling {o.number}</h1>
      {o.needsAttention ? (
        <p role="alert" className="bg-sticker p-3 text-ink">
          {o.needsAttention}. Neem contact op met de klant en betaal zo nodig terug via Mollie.
        </p>
      ) : null}
      <div className="grid gap-6 lg:grid-cols-2">
        <section
          aria-labelledby="cust"
          className="space-y-1 rounded-2xl border border-glass-border bg-surface p-5 text-sm"
        >
          <h2 id="cust" className="font-heading text-lg">
            Klant
          </h2>
          <p>{o.name}</p>
          <p>
            <a href={`mailto:${o.email}`} className="underline">
              {o.email}
            </a>
          </p>
          {o.phone ? <p>{o.phone}</p> : null}
          <p>
            {o.address.street} {o.address.houseNumber}
            <br />
            {o.address.postalCode} {o.address.city}, {o.address.country}
          </p>
        </section>
        <section
          aria-labelledby="pay"
          className="space-y-1 rounded-2xl border border-glass-border bg-surface p-5 text-sm"
        >
          <h2 id="pay" className="font-heading text-lg">
            Betaling & status
          </h2>
          <p>Status: {orderStatusLabel[o.status]}</p>
          <p>Geplaatst: {formatDateNl(o.createdAt)}</p>
          <p>Betaald: {o.paidAt ? formatDateNl(o.paidAt) : 'nog niet'}</p>
          <p>Mollie-betaling: {o.molliePaymentId ?? '—'}</p>
          {o.paidAt ? (
            <form action={setOrderStatusAction} className="flex flex-wrap items-end gap-2 pt-2">
              <input type="hidden" name="id" value={o.id} />
              <label className="flex flex-col gap-1">
                <span className="text-sm font-medium">Status wijzigen</span>
                <select name="status" defaultValue={o.status} className={inputCls}>
                  {MANUAL.map((s) => (
                    <option key={s} value={s}>
                      {orderStatusLabel[s]}
                    </option>
                  ))}
                </select>
              </label>
              <PixelButton type="submit" size="sm" variant="secondary">
                Bijwerken
              </PixelButton>
            </form>
          ) : (
            <p className="pt-2 text-xs text-fg-muted">
              De status kan worden aangepast zodra de bestelling is betaald.
            </p>
          )}
        </section>
      </div>
      <section
        aria-labelledby="items"
        className="space-y-2 rounded-2xl border border-glass-border bg-surface p-5 text-sm"
      >
        <h2 id="items" className="font-heading text-lg">
          Artikelen
        </h2>
        <ul className="space-y-1">
          {o.items.map((i, n) => (
            <li key={n} className="flex justify-between">
              <span>
                {i.quantity} × {i.name}
              </span>
              <span className="font-mono">{formatPrice(i.unitPriceCents * i.quantity)}</span>
            </li>
          ))}
        </ul>
        <p className="flex justify-between border-t border-line pt-2">
          <span>Verzendkosten</span>
          <span className="font-mono">{formatPrice(o.shippingCents)}</span>
        </p>
        <p className="flex justify-between font-display uppercase">
          <span>Totaal</span>
          <span className="font-mono">{formatPrice(o.totalCents)}</span>
        </p>
      </section>
    </div>
  )
}
