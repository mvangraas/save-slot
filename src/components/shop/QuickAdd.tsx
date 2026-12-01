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
  variant = 'filled',
}: {
  productId: string
  stock: number
  demo?: boolean
  name: string
  variant?: 'filled' | 'outline' | 'icon'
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
  if (variant === 'icon') {
    return (
      <button
        type="button"
        disabled={disabled}
        aria-label={
          demo || stock <= 0 ? `${name}: ${label.toLowerCase()}` : `${name} in winkelwagen`
        }
        onClick={() => {
          cart.add(productId, 1, stock)
          setAdded(true)
          playSound('save')
        }}
        className="relative z-10 grid size-11 shrink-0 place-items-center rounded-xl bg-primary text-on-primary transition-colors hover:bg-primary-hover disabled:cursor-not-allowed disabled:bg-fg/10 disabled:text-fg-muted"
      >
        <Icon name={added && !disabled ? 'check' : 'plus'} />
      </button>
    )
  }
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
      className={
        'relative z-10 inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold transition-all duration-200 disabled:cursor-not-allowed ' +
        (variant === 'filled'
          ? 'bg-primary text-on-primary hover:bg-primary-hover disabled:bg-fg/10 disabled:text-fg-muted'
          : 'border border-primary text-fg hover:bg-primary hover:text-on-primary disabled:border-line disabled:text-fg-muted disabled:hover:bg-transparent')
      }
    >
      <Icon name={added && !disabled ? 'check' : 'cart'} className="size-4" />
      {label}
    </button>
  )
}
