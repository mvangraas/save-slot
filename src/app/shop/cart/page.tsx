import type { Metadata } from 'next'
import { readShopConfig } from '@/config/shop'
import { CartView } from '@/components/shop/CartView'
import { checkoutAvailability } from '@/lib/shop/availability'

export const metadata: Metadata = { title: 'Winkelwagen', robots: { index: false } }

export default function CartPage() {
  const cfg = readShopConfig()
  return (
    <div className="space-y-8">
      <h1 className="font-heading text-3xl leading-tight sm:text-5xl">Winkelwagen</h1>
      <CartView
        checkoutOpen={checkoutAvailability().open}
        shippingCents={cfg.shippingCents}
        freeShippingFromCents={cfg.freeShippingFromCents}
      />
    </div>
  )
}
