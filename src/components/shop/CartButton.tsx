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
      className="relative inline-flex size-11 items-center justify-center rounded-xl text-fg transition-colors hover:bg-fg/[0.06] hover:text-primary-soft"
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
          className="absolute top-1 right-0.5 grid h-[1.125rem] min-w-[1.125rem] animate-sticker-pop place-items-center rounded-full bg-primary px-1 text-[0.6875rem] leading-none font-semibold text-white shadow-[0_0_12px_rgb(120_0_255/0.7)]"
        >
          {count}
        </span>
      ) : null}
    </Link>
  )
}
