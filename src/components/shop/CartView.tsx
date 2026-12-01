'use client'

import Link from 'next/link'
import { useEffect, useState, useTransition } from 'react'
import {
  getCartProductsAction,
  previewDiscountAction,
  type CartProduct,
  type DiscountPreview,
} from '@/app/actions/shop'
import { inputCls } from '@/components/forms/fieldStyles'
import { EmptyState } from '@/components/retro/EmptyState'
import { LoadingState } from '@/components/retro/LoadingState'
import { PixelButton } from '@/components/retro/PixelButton'
import { Icon } from '@/components/ui/Icon'
import { formatPrice } from '@/lib/format'
import { cart, setDiscountCode, useCart, useDiscountCode } from '@/lib/shop/cart'
import { visualKindFor } from '@/lib/shop/catalog'
import { ProductIcon } from './ProductIcon'

/** Loads current product data for the ids in the cart; prices always come from the server. */
export function useCartProducts() {
  const lines = useCart()
  const key = lines
    .map((l) => l.productId)
    .sort()
    .join(',')
  const [state, setState] = useState<{ key: string; products: CartProduct[] } | null>(null)
  const [error, setError] = useState(false)

  useEffect(() => {
    let cancelled = false
    if (!key) return
    getCartProductsAction(key.split(','))
      .then((products) => !cancelled && setState({ key, products }))
      .catch(() => !cancelled && setError(true))
    return () => {
      cancelled = true
    }
  }, [key])

  const loading = key !== '' && state?.key !== key && !error
  const products = state?.products ?? []
  const rows = lines.flatMap((l) => {
    const p = products.find((x) => x.id === l.productId)
    return p ? [{ ...l, product: p }] : []
  })
  const missing = loading ? [] : lines.filter((l) => !products.some((p) => p.id === l.productId))
  const subtotal = rows.reduce((n, r) => n + r.product.priceCents * r.quantity, 0)
  const overStock = rows.some((r) => r.quantity > r.product.stock)
  return { lines, rows, missing, subtotal, overStock, loading, error }
}

/** Shows the discount for the current cart, re-checked on the server whenever the cart changes. */
export function useDiscountPreview(subtotal: number) {
  const code = useDiscountCode()
  const lines = useCart()
  const [preview, setPreview] = useState<{ key: string; res: DiscountPreview } | null>(null)
  const key = `${code}|${subtotal}`
  useEffect(() => {
    let cancelled = false
    if (!code || subtotal === 0) return
    previewDiscountAction(code, lines).then((res) => !cancelled && setPreview({ key, res }))
    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- key covers code and subtotal
  }, [key])
  const res = code && preview?.key === key ? preview.res : null
  return { code, res, discountCents: res?.ok ? res.cents : 0 }
}

export function CartView({
  checkoutOpen,
  shippingCents,
  freeShippingFromCents,
}: {
  checkoutOpen: boolean
  shippingCents: number | null
  freeShippingFromCents: number | null
}) {
  const { lines, rows, missing, subtotal, overStock, loading, error } = useCartProducts()
  const { code, res, discountCents } = useDiscountPreview(subtotal)

  useEffect(() => {
    // Drop products that no longer exist or were taken offline.
    for (const m of missing) cart.remove(m.productId)
  }, [missing])

  if (error) {
    return (
      <p role="alert" className="text-danger">
        Je winkelwagen kon niet worden geladen. Vernieuw de pagina.
      </p>
    )
  }
  if (lines.length === 0) {
    return (
      <EmptyState
        title="JE WINKELWAGEN IS LEEG"
        description={<p>Ontdek de nieuwste tech, games en consoles in de shop.</p>}
        action={
          <PixelButton href="/shop" variant="screen">
            Naar de shop
          </PixelButton>
        }
      />
    )
  }
  if (loading) return <LoadingState label="Winkelwagen laden" />

  const afterDiscount = subtotal - discountCents
  const shipping =
    shippingCents === null
      ? null
      : freeShippingFromCents !== null && afterDiscount >= freeShippingFromCents
        ? 0
        : shippingCents

  return (
    <div className="grid gap-6 lg:grid-cols-[2fr_1fr]">
      <ul className="space-y-3" aria-label="Artikelen in je winkelwagen">
        {rows.map(({ product: p, quantity }) => (
          <li key={p.id} className="flex flex-wrap items-center gap-4 card p-4">
            {p.imageUrl ? (
              // eslint-disable-next-line @next/next/no-img-element -- owner-uploaded thumbnail
              <img
                src={p.imageUrl}
                alt=""
                className="size-20 rounded-xl bg-surface-2 object-contain"
              />
            ) : (
              <div
                aria-hidden
                className="grid size-20 place-items-center rounded-xl bg-[#123f4a] text-primary"
              >
                <ProductIcon
                  kind={visualKindFor({ name: p.name, categorySlug: p.categorySlug })}
                  className="size-8"
                />
              </div>
            )}
            <div className="min-w-40 flex-1">
              {p.brand ? <p className="text-xs text-fg-muted">{p.brand}</p> : null}
              <Link href={`/shop/${p.slug}`} className="font-semibold hover:text-primary-soft">
                {p.name}
              </Link>
              <p className="text-sm text-fg-muted">{formatPrice(p.priceCents)} per stuk</p>
              {quantity > p.stock ? (
                <p role="alert" className="text-sm text-danger">
                  Nog maar {p.stock} op voorraad: verlaag het aantal.
                </p>
              ) : null}
            </div>
            <div className="flex items-center rounded-full border border-line">
              <button
                type="button"
                onClick={() => cart.set(p.id, quantity - 1)}
                className="grid size-10 place-items-center rounded-full hover:bg-fg/[0.06]"
              >
                <Icon name="minus" className="size-4" />
                <span className="sr-only">Eén {p.name} minder</span>
              </button>
              <span className="w-8 text-center tabular-nums" aria-live="polite">
                <span className="sr-only">Aantal {p.name}: </span>
                {quantity}
              </span>
              <button
                type="button"
                disabled={quantity >= Math.min(10, p.stock)}
                onClick={() => cart.set(p.id, quantity + 1)}
                className="grid size-10 place-items-center rounded-full hover:bg-fg/[0.06] disabled:opacity-40"
              >
                <Icon name="plus" className="size-4" />
                <span className="sr-only">Eén {p.name} meer</span>
              </button>
            </div>
            <p className="w-24 text-right font-semibold tabular-nums">
              {formatPrice(p.priceCents * quantity)}
            </p>
            <button
              type="button"
              onClick={() => cart.remove(p.id)}
              className="grid size-10 place-items-center rounded-full text-fg-muted hover:bg-danger/10 hover:text-danger"
            >
              <Icon name="trash" className="size-4" />
              <span className="sr-only">Verwijder {p.name}</span>
            </button>
          </li>
        ))}
      </ul>
      <aside aria-label="Overzicht" className="h-fit space-y-4 card p-6 lg:sticky lg:top-24">
        <h2 className="font-heading text-xl">Overzicht</h2>
        <DiscountField code={code} res={res} />
        <dl className="space-y-2 text-sm">
          <div className="flex justify-between">
            <dt className="text-fg-muted">Subtotaal</dt>
            <dd className="tabular-nums">{formatPrice(subtotal)}</dd>
          </div>
          {discountCents > 0 ? (
            <div className="flex justify-between text-success">
              <dt>Korting ({code})</dt>
              <dd className="tabular-nums">− {formatPrice(discountCents)}</dd>
            </div>
          ) : null}
          <div className="flex justify-between">
            <dt className="text-fg-muted">Verzendkosten</dt>
            <dd className="tabular-nums">
              {shipping === null
                ? 'bij afrekenen'
                : shipping === 0
                  ? 'Gratis'
                  : formatPrice(shipping)}
            </dd>
          </div>
          <div className="flex justify-between border-t border-line pt-3 text-base font-semibold">
            <dt>Totaal</dt>
            <dd className="tabular-nums">{formatPrice(afterDiscount + (shipping ?? 0))}</dd>
          </div>
        </dl>
        {checkoutOpen ? (
          <PixelButton
            href="/shop/checkout"
            size="lg"
            className="w-full"
            aria-disabled={overStock || undefined}
          >
            Afrekenen
            <Icon name="arrowRight" className="size-4" />
          </PixelButton>
        ) : (
          <p className="rounded-xl border border-glass-border bg-surface-2/60 p-3 text-sm">
            Bestellen kan binnenkort. Je winkelwagen blijft in deze browser bewaard.
          </p>
        )}
        <p className="flex items-center gap-2 text-xs text-fg-muted">
          <Icon name="lock" className="size-4" /> Veilig betalen via Mollie
        </p>
      </aside>
    </div>
  )
}

function DiscountField({ code, res }: { code: string; res: DiscountPreview | null }) {
  const [value, setValue] = useState('')
  const [pending, start] = useTransition()
  if (code) {
    return (
      <div className="flex items-center justify-between gap-2 rounded-xl border border-glass-border bg-surface-2/60 px-3 py-2 text-sm">
        <span>
          <Icon name="tag" className="mr-1.5 inline size-4 text-primary-soft" />
          <strong>{code}</strong>
          {res && !res.ok ? (
            <span role="alert" className="block text-danger">
              {res.error}
            </span>
          ) : null}
        </span>
        <button
          type="button"
          onClick={() => setDiscountCode('')}
          className="min-h-9 text-xs text-fg-muted underline hover:text-fg"
        >
          Verwijderen
        </button>
      </div>
    )
  }
  return (
    <form
      className="flex gap-2"
      onSubmit={(e) => {
        e.preventDefault()
        start(() => setDiscountCode(value.trim().toUpperCase()))
      }}
    >
      <label htmlFor="discount" className="sr-only">
        Kortingscode
      </label>
      <input
        id="discount"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="Kortingscode"
        autoComplete="off"
        className={inputCls}
      />
      <PixelButton type="submit" variant="secondary" disabled={pending || !value.trim()}>
        Toepassen
      </PixelButton>
    </form>
  )
}
