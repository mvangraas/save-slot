import { cn } from '@/lib/cn'
import { visualKindFor } from '@/lib/shop/catalog'
import {
  productBadgeLabel,
  type Product,
  type ProductBadge,
  type ProductImage,
} from '@/lib/shop/types'
import { formatPrice } from '@/lib/format'
import { ProductIcon } from './ProductIcon'

/** First product photo, or a brand-free illustration until the owner adds photos. */
export function ProductVisual({
  image,
  product,
  className,
  sizes = 'small',
}: {
  image: ProductImage | undefined
  product: Pick<Product, 'name' | 'categorySlug'>
  className?: string
  sizes?: 'small' | 'large'
}) {
  if (image) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- owner-uploaded, already resized
      <img
        src={image.url}
        alt={image.alt ?? product.name}
        loading={sizes === 'large' ? 'eager' : 'lazy'}
        className={cn(
          'w-full bg-surface-2 object-contain transition-transform duration-500 group-hover:scale-[1.04]',
          sizes === 'large' ? 'aspect-square' : 'aspect-[2/1]',
          className,
        )}
      />
    )
  }
  return (
    <div
      role="img"
      aria-label={`${product.name} (nog geen foto)`}
      className={cn(
        'grid aspect-[2/1] w-full place-items-center bg-[#123f4a] text-primary',
        sizes === 'large' && 'aspect-square',
        className,
      )}
    >
      <ProductIcon
        kind={visualKindFor(product)}
        className={cn(
          'transition-transform duration-500 group-hover:scale-110',
          sizes === 'large' ? 'size-28' : 'size-12',
        )}
      />
    </div>
  )
}

export function StockBadge({ stock, demo }: { stock: number; demo?: boolean }) {
  if (demo) {
    return (
      <span className="rounded-full border border-fg/20 px-2.5 py-0.5 text-xs font-semibold text-fg-muted">
        Voorbeeld
      </span>
    )
  }
  if (stock <= 0) {
    return (
      <span className="rounded-full bg-fg/10 px-2.5 py-0.5 text-xs font-semibold text-fg-muted">
        Uitverkocht
      </span>
    )
  }
  if (stock <= 2) {
    return (
      <span className="rounded-full bg-sticker px-2.5 py-0.5 text-xs font-semibold text-ink">
        Nog {stock} op voorraad
      </span>
    )
  }
  return (
    <span className="rounded-full border border-success/30 bg-success/10 px-2.5 py-0.5 text-xs font-semibold text-success">
      Op voorraad
    </span>
  )
}

export function BadgePill({ badge, className }: { badge: ProductBadge; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex rounded-md bg-cta px-2 py-0.5 text-xs font-semibold text-on-cta',
        className,
      )}
    >
      {productBadgeLabel[badge]}
    </span>
  )
}

export function PriceTag({
  priceCents,
  compareAtCents,
  size = 'md',
}: {
  priceCents: number
  compareAtCents: number | null
  size?: 'md' | 'lg'
}) {
  const sale = compareAtCents !== null && compareAtCents > priceCents
  return (
    <p className="flex flex-wrap items-baseline gap-2">
      <span className={cn('font-heading text-primary', size === 'lg' ? 'text-3xl' : 'text-xl')}>
        {formatPrice(priceCents)}
      </span>
      {sale ? (
        <span className="text-sm text-fg-muted line-through">
          <span className="sr-only">Was </span>
          {formatPrice(compareAtCents)}
        </span>
      ) : null}
    </p>
  )
}
