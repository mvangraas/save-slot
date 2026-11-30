'use client'

import { useState } from 'react'
import { Icon } from '@/components/ui/Icon'
import { cart, useCart } from '@/lib/shop/cart'
import { playSound } from '@/lib/sound'

/** "In winkelwagen" on a product card. Sits above the card's full-size link. */
export function QuickAdd({
  productId,
  stock,
  demo,
  name,
}: {
  productId: string
  stock: number
  demo?: boolean
  name: string
}) {
  const inCart = useCart().find((l) => l.productId === productId)?.quantity ?? 0
  const [added, setAdded] = useState(false)
  const disabled = demo || stock <= 0 || inCart >= Math.min(10, stock)
  const label = demo
    ? 'Voorbeeld'
    : stock <= 0
      ? 'Uitverkocht'
      : added
        ? 'Toegevoegd'
        : 'In winkelwagen'
  return (
    <button
      type="button"
      disabled={disabled}
      aria-label={demo || stock <= 0 ? `${name}: ${label.toLowerCase()}` : `${name} in winkelwagen`}
      onClick={() => {
        cart.add(productId, 1, stock)
        setAdded(true)
        playSound('save')
      }}
      className="relative z-10 inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-full bg-primary/90 px-4 text-sm font-semibold text-white transition-all duration-200 hover:bg-primary hover:shadow-[0_8px_24px_-8px_rgb(120_0_255/0.9)] disabled:cursor-not-allowed disabled:bg-fg/10 disabled:text-fg-muted disabled:shadow-none"
    >
      <Icon name={added && !disabled ? 'check' : 'cart'} className="size-4" />
      {label}
    </button>
  )
}
