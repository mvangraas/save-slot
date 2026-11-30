'use client'

import { useState } from 'react'
import { cn } from '@/lib/cn'
import type { Product } from '@/lib/shop/types'
import { BadgePill, ProductVisual } from './ProductVisual'

/** Main photo with clickable thumbnails. */
export function ProductGallery({ product: p }: { product: Product }) {
  const [index, setIndex] = useState(0)
  const current = p.images[index] ?? p.images[0]
  return (
    <div className="space-y-3">
      <div className="relative overflow-hidden card">
        <ProductVisual image={current} product={p} sizes="large" />
        {p.badge ? <BadgePill badge={p.badge} className="absolute top-4 left-4" /> : null}
      </div>
      {p.images.length > 1 ? (
        <ul className="grid grid-cols-5 gap-2" aria-label="Foto’s">
          {p.images.map((img, i) => (
            <li key={img.id}>
              <button
                type="button"
                onClick={() => setIndex(i)}
                aria-pressed={i === index}
                aria-label={`Foto ${i + 1} tonen`}
                className={cn(
                  'block w-full overflow-hidden rounded-xl border-2 transition-colors',
                  i === index ? 'border-primary' : 'border-transparent hover:border-fg/20',
                )}
              >
                <ProductVisual image={img} product={p} />
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  )
}
