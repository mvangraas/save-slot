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
      className="relative inline-flex size-11 items-center justify-center rounded-xl text-fg-muted transition-colors hover:bg-fg/[0.06] hover:text-fg"
      aria-label={count > 0 ? `Cart, ${count} item${count === 1 ? '' : 's'}` : 'Cart, empty'}
    >
      <Icon name="cart" />
      {count > 0 ? (
        <span
          aria-hidden
          className="absolute top-1 right-0.5 grid h-[1.125rem] min-w-[1.125rem] animate-sticker-pop place-items-center rounded-full bg-linear-120 from-[#7c3aed] to-[#2563eb] px-1 text-[0.6875rem] leading-none font-semibold text-white shadow-[0_0_12px_rgb(139_92_246/0.7)]"
        >
          {count}
        </span>
      ) : null}
    </Link>
  )
}
