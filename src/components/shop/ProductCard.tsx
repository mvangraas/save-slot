import Link from 'next/link'
import { cn } from '@/lib/cn'
import type { Product } from '@/lib/shop/types'
import { BadgePill, PriceTag, ProductVisual, StockBadge } from './ProductVisual'
import { QuickAdd } from './QuickAdd'

/**
 * `full` (shop): icon/photo panel, category, name, price and a filled button.
 * `compact` (homepage): name, price and an outline button, no image.
 */
export function ProductCard({
  product: p,
  variant = 'full',
}: {
  product: Product
  variant?: 'full' | 'compact'
}) {
  const compact = variant === 'compact'
  return (
    <article className="group relative flex h-full card-hover flex-col overflow-hidden card">
      {compact ? null : (
        <div className="relative overflow-hidden">
          <ProductVisual image={p.images[0]} product={p} />
          {p.badge ? <BadgePill badge={p.badge} className="absolute top-3 left-3" /> : null}
        </div>
      )}
      <div className={cn('flex flex-1 flex-col gap-1.5 p-4', compact ? 'pt-4' : 'pt-3')}>
        {compact && p.badge ? <BadgePill badge={p.badge} className="mb-1 self-start" /> : null}
        {!compact && (p.categoryName || p.brand) ? (
          <p className="text-xs text-fg-muted">{p.brand ?? p.categoryName}</p>
        ) : null}
        <h3 className="leading-snug font-semibold">
          <Link href={`/shop/${p.slug}`} className="after:absolute after:inset-0 after:rounded-2xl">
            {p.name}
          </Link>
        </h3>
        <PriceTag priceCents={p.priceCents} compareAtCents={p.compareAtCents} />
        <div className="mt-auto space-y-3 pt-2">
          {p.demo || compact ? null : <StockBadge stock={p.stock} />}
          <QuickAdd
            productId={p.id}
            stock={p.stock}
            demo={p.demo}
            name={p.name}
            variant={compact ? 'outline' : 'filled'}
          />
        </div>
      </div>
    </article>
  )
}
