'use client'

import Link from 'next/link'
import { useState } from 'react'
import { PixelButton } from '@/components/retro/PixelButton'
import { cart, useCart } from '@/lib/shop/cart'
import { playSound } from '@/lib/sound'

export function AddToCart({
  productId,
  stock,
  demo = false,
}: {
  productId: string
  stock: number
  demo?: boolean
}) {
  const lines = useCart()
  const inCart = lines.find((l) => l.productId === productId)?.quantity ?? 0
  const [qty, setQty] = useState(1)
  const [added, setAdded] = useState(false)
  const max = Math.max(0, Math.min(10, stock) - inCart)

  if (demo) {
    return (
      <p className="rounded-2xl border border-glass-border bg-surface-2/60 p-4 text-sm text-fg-muted">
        Dit is een voorbeeldproduct. Het is (nog) niet te koop. Zodra de winkel echte producten
        heeft, verschijnen die hier.
      </p>
    )
  }
  if (stock <= 0) {
    return <p className="text-sm font-semibold text-fg-muted">Uitverkocht</p>
  }
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-end gap-3">
        <label className="flex flex-col gap-1">
          <span className="text-sm font-medium">Aantal</span>
          <select
            value={Math.min(qty, Math.max(1, max))}
            onChange={(e) => setQty(Number(e.target.value))}
            disabled={max === 0}
            className="min-h-12 rounded-full border border-line bg-surface px-4 text-base"
          >
            {Array.from({ length: Math.max(1, max) }, (_, i) => i + 1).map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </label>
        <PixelButton
          size="lg"
          disabled={max === 0}
          onClick={() => {
            cart.add(productId, qty, stock)
            setAdded(true)
            playSound('save')
          }}
        >
          In winkelwagen
        </PixelButton>
      </div>
      <p role="status" className="text-sm text-fg-muted">
        {added || inCart > 0 ? (
          <>
            {inCart} in je winkelwagen ·{' '}
            <Link href="/shop/cart" className="text-primary-soft underline">
              Bekijk winkelwagen
            </Link>
          </>
        ) : null}
        {max === 0 && inCart > 0 ? ' · Meer hebben we niet op voorraad.' : null}
      </p>
    </div>
  )
}
