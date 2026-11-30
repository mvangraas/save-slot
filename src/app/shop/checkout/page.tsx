import type { Metadata } from 'next'
import { CheckoutForm } from '@/components/shop/CheckoutForm'
import { LcdPanel } from '@/components/retro/LcdPanel'
import { PixelButton } from '@/components/retro/PixelButton'
import { readShopConfig, vatNote } from '@/config/shop'
import { checkoutAvailability } from '@/lib/shop/availability'

export const metadata: Metadata = { title: 'Afrekenen', robots: { index: false } }

export default function CheckoutPage() {
  const cfg = readShopConfig()
  const availability = checkoutAvailability(cfg)
  return (
    <div className="space-y-8">
      <h1 className="font-heading text-3xl leading-tight sm:text-5xl">Afrekenen</h1>
      {availability.open && cfg.business && cfg.shippingCents !== null ? (
        <CheckoutForm
          shippingCents={cfg.shippingCents}
          freeShippingFromCents={cfg.freeShippingFromCents}
          vatNote={vatNote[cfg.business.vatMode]}
          sellerName={cfg.business.legalName}
        />
      ) : (
        <LcdPanel as="section" aria-labelledby="closed-title" screenClassName="text-center">
          <h2 id="closed-title" className="font-heading text-lg leading-tight">
            BESTELLEN KAN BINNENKORT
          </h2>
          <p className="mt-3 text-sm">
            We richten de betalingen en de voorwaarden nog in. Je winkelwagen blijft bewaard in deze
            browser en er wordt niets afgeschreven tot bestellen mogelijk is.
          </p>
          <div className="mt-5">
            <PixelButton href="/shop/cart" variant="screen">
              Terug naar winkelwagen
            </PixelButton>
          </div>
        </LcdPanel>
      )}
    </div>
  )
}
