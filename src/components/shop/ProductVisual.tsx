import { cn } from '@/lib/cn'
import { visualKindFor } from '@/lib/shop/catalog'
import {
  productBadgeLabel,
  type Product,
  type ProductBadge,
  type ProductImage,
} from '@/lib/shop/types'
import { formatPrice } from '@/lib/format'
import { DeviceArt } from './DeviceArt'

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
          'aspect-square w-full bg-surface-2 object-contain transition-transform duration-500 group-hover:scale-[1.04]',
          className,
        )}
      />
    )
  }
  return (
    <div
      role="img"
      aria-label={`${product.name} (illustratie, nog geen foto)`}
      className={cn(
        'aspect-square w-full bg-[radial-gradient(circle_at_50%_40%,#1a1030,transparent_70%)] p-6 transition-transform duration-500 group-hover:scale-[1.04]',
        className,
      )}
    >
      <DeviceArt kind={visualKindFor(product)} />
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
        'inline-flex rounded-md bg-primary px-2 py-0.5 text-xs font-semibold text-white shadow-[0_0_16px_rgb(120_0_255/0.6)]',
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
      <span className={cn('font-heading', size === 'lg' ? 'text-3xl' : 'text-lg')}>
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
