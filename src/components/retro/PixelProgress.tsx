import { cn } from '@/lib/cn'
import type { Platform } from '@/lib/types'

type Props = {
  value: number
  max: number
  label: string
  tone?: Platform
  /** @deprecated kept for API compatibility */
  blocks?: number
  className?: string
}

/** Slim neon progress bar. Exposes a real progressbar to assistive tech. */
export function PixelProgress({ value, max, label, tone = 'gb', className }: Props) {
  const pct = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0
  return (
    <div className={cn('space-y-2', className)}>
      <div className="flex items-baseline justify-between gap-3 text-sm">
        <span className="font-display font-semibold">{label}</span>
        <span className="font-mono text-fg-muted">
          {value}/{max} · {pct}%
        </span>
      </div>
      <div
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuenow={value}
        aria-valuetext={`${value} of ${max} (${pct}%)`}
        className="h-2.5 overflow-hidden rounded-full bg-fg/[0.08]"
      >
        <span
          className={cn(
            'block h-full rounded-full transition-[width] duration-700 ease-out',
            tone === 'gb'
              ? 'bg-linear-90 from-[#65a30d] to-[#a3e635] shadow-[0_0_14px_rgb(163_230_53/0.5)]'
              : 'bg-linear-90 from-[#7c3aed] to-[#22d3ee] shadow-[0_0_14px_rgb(139_92_246/0.55)]',
          )}
          style={{ width: `${Math.max(pct, value > 0 ? 2 : 0)}%` }}
        />
      </div>
    </div>
  )
}
