import Link from 'next/link'
import type { Product } from '@/lib/shop/types'
import { BadgePill, PriceTag, ProductVisual, StockBadge } from './ProductVisual'
import { QuickAdd } from './QuickAdd'

export function ProductCard({ product: p }: { product: Product }) {
  return (
    <article className="group relative flex h-full card-hover flex-col overflow-hidden card">
      <div className="relative overflow-hidden">
        <ProductVisual image={p.images[0]} product={p} />
        {p.badge ? <BadgePill badge={p.badge} className="absolute top-3 left-3" /> : null}
      </div>
      <div className="flex flex-1 flex-col gap-2 p-4 pt-2">
        {p.brand ? <p className="text-xs font-medium text-fg-muted">{p.brand}</p> : null}
        <h3 className="text-[0.9375rem] leading-snug font-medium">
          <Link href={`/shop/${p.slug}`} className="after:absolute after:inset-0 after:rounded-2xl">
            {p.name}
          </Link>
        </h3>
        <PriceTag priceCents={p.priceCents} compareAtCents={p.compareAtCents} />
        <div className="mt-auto space-y-3 pt-1">
          {p.demo ? null : <StockBadge stock={p.stock} />}
          <QuickAdd productId={p.id} stock={p.stock} demo={p.demo} name={p.name} />
        </div>
      </div>
    </article>
  )
}
