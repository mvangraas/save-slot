import type { VisualKind } from '@/lib/shop/catalog'
import { Icon, type IconName } from '@/components/ui/Icon'
import { cn } from '@/lib/cn'

const map: Record<Exclude<VisualKind, 'earbuds'>, IconName> = {
  phone: 'phone',
  tablet: 'tablet',
  laptop: 'laptop',
  console: 'monitor',
  handheld: 'monitor',
  controller: 'gamepad',
  retro: 'cartridge',
  box: 'bag',
}

/** Line icon for a product kind (used until the owner uploads a photo). */
export function ProductIcon({ kind, className }: { kind: VisualKind; className?: string }) {
  if (kind === 'earbuds') {
    // Two in-ear buds, drawn in the same stroke style as the Lucide set.
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.75}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden
        className={cn('size-5 shrink-0', className)}
      >
        <path d="M7.5 4a3.5 3.5 0 0 0-3.5 3.5c0 1.9 1.4 3.3 3 3.5V20h2V8.2A3.5 3.5 0 0 0 7.5 4Z" />
        <path d="M16.5 4A3.5 3.5 0 0 1 20 7.5c0 1.9-1.4 3.3-3 3.5V20h-2V8.2A3.5 3.5 0 0 1 16.5 4Z" />
      </svg>
    )
  }
  return <Icon name={map[kind]} className={className} />
}
