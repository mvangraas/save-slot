'use client'

import Link from 'next/link'
import { Icon } from '@/components/ui/Icon'
import { cartCount, useCart } from '@/lib/shop/cart'

/** Header cart link with item count (counted in this browser). */
export function CartButton() {
  const count = cartCount(useCart())
  return (
    <Link
      href="/shop/cart"
      className="relative inline-flex size-11 items-center justify-center rounded-xl bg-cta text-on-cta shadow-[0_8px_24px_-12px_rgb(255_138_61/0.9)] transition-colors hover:bg-cta-hover"
      aria-label={
        count > 0
          ? `Winkelwagen, ${count} ${count === 1 ? 'artikel' : 'artikelen'}`
          : 'Winkelwagen, leeg'
      }
    >
      <Icon name="cart" />
      {count > 0 ? (
        <span
          aria-hidden
          className="absolute -top-1.5 -right-1.5 grid h-5 min-w-5 animate-sticker-pop place-items-center rounded-full bg-bg px-1 text-[0.6875rem] leading-none font-semibold text-fg ring-2 ring-cta"
        >
          {count}
        </span>
      ) : null}
    </Link>
  )
}
