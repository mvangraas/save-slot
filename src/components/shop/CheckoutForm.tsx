'use client'

import Link from 'next/link'
import { checkoutAction } from '@/app/actions/shop'
import { Field, FormMessage, inputCls, TextField } from '@/components/forms/Field'
import { useForm } from '@/components/forms/useForm'
import { EmptyState } from '@/components/retro/EmptyState'
import { LoadingState } from '@/components/retro/LoadingState'
import { PixelButton } from '@/components/retro/PixelButton'
import { Icon } from '@/components/ui/Icon'
import { formatPrice } from '@/lib/format'
import { useCartProducts, useDiscountPreview } from './CartView'

type Props = {
  shippingCents: number
  freeShippingFromCents: number | null
  vatNote: string
  sellerName: string
}

export function CheckoutForm({ shippingCents, freeShippingFromCents, vatNote, sellerName }: Props) {
  const { lines, rows, subtotal, overStock, loading } = useCartProducts()
  const { code, res, discountCents } = useDiscountPreview(subtotal)
  const { state, pending, formProps } = useForm(checkoutAction)

  if (lines.length === 0) {
    return (
      <EmptyState
        title="JE WINKELWAGEN IS LEEG"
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
    freeShippingFromCents !== null && afterDiscount >= freeShippingFromCents ? 0 : shippingCents
  const e = state.errors ?? {}

  return (
    <form {...formProps} className="grid gap-8 lg:grid-cols-[3fr_2fr]" noValidate>
      <input
        type="hidden"
        name="cart"
        value={JSON.stringify(rows.map((r) => ({ productId: r.product.id, quantity: r.quantity })))}
      />
      <input type="hidden" name="discountCode" value={res?.ok ? code : ''} />
      <div className="space-y-6">
        <div className="card p-6">
          <fieldset className="space-y-4">
            <legend className="mb-4 font-heading text-lg">1. Jouw gegevens</legend>
            <TextField
              label="Volledige naam"
              name="name"
              autoComplete="name"
              required
              error={e.name}
            />
            <TextField
              label="E-mailadres"
              name="email"
              type="email"
              autoComplete="email"
              required
              hint="Voor je orderbevestiging en verzendupdates."
              error={e.email}
            />
            <TextField
              label="Telefoonnummer (optioneel)"
              name="phone"
              type="tel"
              autoComplete="tel"
              hint="Alleen voor als er iets misgaat met de bezorging."
              error={e.phone}
            />
          </fieldset>
        </div>
        <div className="card p-6">
          <fieldset className="grid gap-4 sm:grid-cols-[2fr_1fr]">
            <legend className="mb-4 font-heading text-lg sm:col-span-2">2. Bezorgadres</legend>
            <TextField
              label="Straat"
              name="street"
              autoComplete="address-line1"
              required
              error={e.street}
            />
            <TextField label="Huisnummer" name="houseNumber" required error={e.houseNumber} />
            <TextField
              label="Postcode"
              name="postalCode"
              autoComplete="postal-code"
              required
              error={e.postalCode}
            />
            <TextField
              label="Woonplaats"
              name="city"
              autoComplete="address-level2"
              required
              error={e.city}
            />
            <Field label="Land" error={e.country} className="sm:col-span-2">
              {(a11y) => (
                <select
                  {...a11y}
                  name="country"
                  defaultValue="NL"
                  autoComplete="country"
                  className={inputCls}
                >
                  <option value="NL">Nederland</option>
                  <option value="BE">België</option>
                </select>
              )}
            </Field>
          </fieldset>
        </div>
      </div>

      <aside aria-label="Overzicht" className="h-fit space-y-4 card p-6 lg:sticky lg:top-24">
        <h2 className="font-heading text-xl">3. Overzicht</h2>
        <ul className="space-y-2 text-sm">
          {rows.map((r) => (
            <li key={r.product.id} className="flex justify-between gap-3">
              <span>
                {r.quantity} × {r.product.name}
              </span>
              <span className="tabular-nums">{formatPrice(r.product.priceCents * r.quantity)}</span>
            </li>
          ))}
        </ul>
        <dl className="space-y-2 border-t border-line pt-3 text-sm">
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
            <dd className="tabular-nums">{shipping === 0 ? 'Gratis' : formatPrice(shipping)}</dd>
          </div>
          <div className="flex justify-between border-t border-line pt-3 text-base font-semibold">
            <dt>Totaal</dt>
            <dd className="tabular-nums">{formatPrice(afterDiscount + shipping)}</dd>
          </div>
        </dl>
        {code && res && !res.ok ? (
          <p className="text-sm text-danger">
            Kortingscode {code}: {res.error}{' '}
            <Link href="/shop/cart" className="underline">
              Aanpassen
            </Link>
          </p>
        ) : null}
        {e.discountCode ? (
          <p role="alert" className="text-sm text-danger">
            {e.discountCode}
          </p>
        ) : null}
        <p className="text-xs text-fg-muted">{vatNote}</p>
        <label className="flex items-start gap-2 text-sm">
          <input
            type="checkbox"
            name="acceptTerms"
            className="mt-1 size-5"
            aria-invalid={e.acceptTerms ? true : undefined}
            aria-describedby={e.acceptTerms ? 'terms-error' : undefined}
          />
          <span>
            Ik ga akkoord met de{' '}
            <Link href="/legal/terms" target="_blank" className="text-primary-soft underline">
              algemene voorwaarden
            </Link>{' '}
            en heb de{' '}
            <Link href="/legal/privacy" target="_blank" className="text-primary-soft underline">
              privacyverklaring
            </Link>{' '}
            van {sellerName} gelezen.
          </span>
        </label>
        {e.acceptTerms ? (
          <p id="terms-error" role="alert" className="text-sm text-danger">
            {e.acceptTerms}
          </p>
        ) : null}
        {e.cart ? (
          <p role="alert" className="text-sm text-danger">
            {e.cart}
          </p>
        ) : null}
        {overStock ? (
          <p role="alert" className="text-sm text-danger">
            Van sommige artikelen is niet genoeg voorraad.{' '}
            <Link href="/shop/cart" className="underline">
              Pas je winkelwagen aan
            </Link>
            .
          </p>
        ) : null}
        <PixelButton type="submit" size="lg" className="w-full" disabled={pending || overStock}>
          <Icon name="lock" className="size-4" />
          {pending ? 'Betaling starten…' : 'Bestellen en betalen'}
        </PixelButton>
        <p className="text-xs text-fg-muted">
          Je betaalt veilig via Mollie (iDEAL, Bancontact of creditcard). Je bestelling is bevestigd
          zodra de betaling binnen is.
        </p>
        <FormMessage ok={state.ok} message={state.message} />
      </aside>
    </form>
  )
}
