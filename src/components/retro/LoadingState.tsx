import { cn } from '@/lib/cn'

type Props = { label?: string; className?: string }

/** Neon spinner with a label. Announced politely to screen readers. */
export function LoadingState({ label = 'Loading', className }: Props) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        'flex flex-col items-center justify-center gap-4 py-16 text-fg-muted',
        className,
      )}
    >
      <span aria-hidden className="relative grid size-12 place-items-center">
        <span className="absolute inset-0 animate-spin rounded-full border-2 border-fg/10 border-t-[#b98cff] border-r-[#22d3ee] [animation-duration:900ms]" />
        <span className="size-2 animate-pulse-dot rounded-full bg-[#22d3ee]" />
      </span>
      <span className="eyebrow">
        {label}
        <span aria-hidden>…</span>
      </span>
    </div>
  )
}
