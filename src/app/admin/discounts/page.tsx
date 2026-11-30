import { Suspense } from 'react'
import { deleteDiscountAction } from '@/app/actions/admin'
import { DiscountForm } from '@/components/admin/DiscountForm'
import { LoadingState } from '@/components/retro/LoadingState'
import { PixelButton } from '@/components/retro/PixelButton'
import { formatDateNl, formatPrice } from '@/lib/format'
import { getShopStore, requireAdmin } from '@/lib/shop'
import { describeDiscount } from '@/lib/shop/discounts'

export const metadata = { title: 'Kortingscodes' }

export default function AdminDiscounts() {
  return (
    <Suspense fallback={<LoadingState />}>
      <Body />
    </Suspense>
  )
}

async function Body() {
  await requireAdmin('/admin/discounts')
  const codes = await getShopStore().listDiscounts()
  return (
    <div className="space-y-8">
      <header className="space-y-2">
        <h1 className="font-heading text-3xl leading-tight">Kortingscodes</h1>
        <p className="text-sm text-fg-muted">
          Klanten vullen een code in hun winkelwagen in. De korting wordt bij het afrekenen opnieuw
          gecontroleerd en pas na betaling als “gebruikt” geteld.
        </p>
      </header>

      <section aria-labelledby="new-code" className="space-y-3">
        <h2 id="new-code" className="font-heading text-lg">
          Nieuwe kortingscode
        </h2>
        <DiscountForm />
      </section>

      <section aria-labelledby="codes" className="space-y-3">
        <h2 id="codes" className="font-heading text-lg">
          Alle kortingscodes
        </h2>
        {codes.length === 0 ? (
          <p className="text-sm text-fg-muted">Nog geen kortingscodes.</p>
        ) : (
          <ul className="space-y-3">
            {codes.map((d) => (
              <li key={d.id}>
                <details className="group card">
                  <summary className="flex min-h-14 cursor-pointer list-none flex-wrap items-center gap-x-4 gap-y-1 px-5 py-3 text-sm">
                    <strong className="font-mono text-base">{d.code}</strong>
                    <span>{describeDiscount(d)}</span>
                    {d.minOrderCents ? (
                      <span className="text-fg-muted">vanaf {formatPrice(d.minOrderCents)}</span>
                    ) : null}
                    <span className="text-fg-muted">
                      {d.uses}× gebruikt{d.maxUses ? ` van ${d.maxUses}` : ''}
                    </span>
                    {d.endsAt ? (
                      <span className="text-fg-muted">tot {formatDateNl(d.endsAt)}</span>
                    ) : null}
                    <span
                      className={
                        d.active
                          ? 'ml-auto rounded-full bg-success/10 px-2.5 py-0.5 text-xs text-success'
                          : 'ml-auto rounded-full bg-fg/10 px-2.5 py-0.5 text-xs text-fg-muted'
                      }
                    >
                      {d.active ? 'Actief' : 'Uit'}
                    </span>
                  </summary>
                  <div className="space-y-3 border-t border-line p-4">
                    <DiscountForm discount={d} />
                    <form action={deleteDiscountAction}>
                      <input type="hidden" name="id" value={d.id} />
                      <PixelButton
                        type="submit"
                        variant="secondary"
                        size="sm"
                        className="bg-sticker-red text-white"
                      >
                        Verwijderen
                      </PixelButton>
                    </form>
                  </div>
                </details>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
