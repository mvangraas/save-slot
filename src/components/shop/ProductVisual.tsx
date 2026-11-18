import { cn } from '@/lib/cn'
import type { ProductImage } from '@/lib/shop/types'

/** First product photo, or an LCD-style placeholder when the owner hasn't added one yet. */
export function ProductVisual({
  image,
  name,
  className,
  sizes = 'small',
}: {
  image: ProductImage | undefined
  name: string
  className?: string
  sizes?: 'small' | 'large'
}) {
  if (image) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- owner-uploaded, already resized
      <img
        src={image.url}
        alt={image.alt ?? name}
        loading={sizes === 'large' ? 'eager' : 'lazy'}
        className={cn(
          'aspect-square w-full bg-surface-2 object-cover transition-transform duration-500 group-hover:scale-[1.03]',
          className,
        )}
      />
    )
  }
  return (
    <div
      role="img"
      aria-label={`${name} (no photo yet)`}
      data-tone="gb"
      className={cn(
        'scanlines grid aspect-square w-full place-items-center bg-lcd-200 bg-[radial-gradient(circle_at_30%_20%,rgb(163_230_53/0.16),transparent_60%)] p-4 text-center text-lcd-700',
        className,
      )}
    >
      <span
        className={cn(
          'font-pixel leading-relaxed',
          sizes === 'large' ? 'text-sm' : 'text-[0.625rem]',
        )}
      >
        NO PHOTO YET
      </span>
    </div>
  )
}

export function StockBadge({ stock }: { stock: number }) {
  if (stock <= 0) {
    return (
      <span className="rounded-full bg-fg/10 px-2.5 py-0.5 text-xs font-semibold text-fg-muted">
        Sold out
      </span>
    )
  }
  if (stock <= 2) {
    return (
      <span className="rounded-full bg-sticker px-2.5 py-0.5 text-xs font-semibold text-ink">
        Only {stock} left
      </span>
    )
  }
  return (
    <span className="rounded-full border border-[#22d3ee]/30 bg-[#22d3ee]/10 px-2.5 py-0.5 text-xs font-semibold text-lcd-200">
      In stock
    </span>
  )
}
