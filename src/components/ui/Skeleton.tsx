import { cn } from '@/lib/cn'

/** Shimmering placeholder block. Purely decorative; pair it with a status label. */
export function Skeleton({ className }: { className?: string }) {
  return <span aria-hidden className={cn('skeleton block', className)} />
}

/** Page-level placeholder: title, intro and a grid of cards. */
export function PageSkeleton({ label = 'Loading', cards = 6 }: { label?: string; cards?: number }) {
  return (
    <div role="status" aria-live="polite" className="space-y-8 py-2">
      <span className="sr-only">{label}…</span>
      <div className="space-y-3">
        <Skeleton className="h-4 w-28" />
        <Skeleton className="h-10 w-2/3 max-w-md" />
        <Skeleton className="h-4 w-full max-w-xl" />
      </div>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: cards }, (_, i) => (
          <div key={i} className="space-y-4 card p-5">
            <Skeleton className="aspect-[4/3] w-full" />
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-3 w-1/2" />
          </div>
        ))}
      </div>
    </div>
  )
}
