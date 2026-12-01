import Link from 'next/link'
import { cn } from '@/lib/cn'

/** The Save Slot app icon: a handheld with a "save" screen on a teal tile with an orange edge. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 48 52"
      aria-hidden
      shapeRendering="crispEdges"
      className={cn('h-10 w-9', className)}
    >
      <rect x="0" y="4" width="48" height="48" rx="12" fill="#ff8a3d" />
      <rect x="0" y="0" width="48" height="48" rx="12" fill="#2ee6c6" />
      {/* handheld */}
      <path fill="#07121a" d="M12 8h21l3 3v29H12z" />
      {/* screen */}
      <rect x="15" y="12" width="18" height="13" fill="#f2f6f7" />
      <path fill="#07121a" d="M23 14h2v4h3v2h-3v3h-2v-3h-3v-2h3z" />
      {/* buttons */}
      <rect x="15" y="30" width="4" height="4" fill="#ff8a3d" />
      <rect x="21" y="30" width="4" height="4" fill="#ff8a3d" />
      <rect x="27" y="30" width="4" height="4" fill="#3b5561" />
    </svg>
  )
}

export function Wordmark({ className }: { className?: string }) {
  return (
    <span className={cn('font-pixel text-[0.8125rem] leading-none tracking-tight', className)}>
      <span className="text-primary">Save</span>
      <span className="text-cream">Slot</span>
    </span>
  )
}

export function Logo({ className }: { className?: string }) {
  return (
    <Link
      href="/"
      className={cn('group inline-flex min-h-11 shrink-0 items-center gap-2.5', className)}
    >
      <LogoMark className="transition-transform duration-300 group-hover:-rotate-6" />
      <Wordmark />
      <span className="sr-only">Save Slot, naar de homepage</span>
    </Link>
  )
}
