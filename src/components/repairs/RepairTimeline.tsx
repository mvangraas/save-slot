import { formatDate } from '@/lib/format'
import { cn } from '@/lib/cn'
import {
  REPAIR_STATUSES,
  repairStatusLabel,
  type RepairEvent,
  type RepairStatus,
} from '@/lib/shop/types'

/** Progress through the repair statuses, plus any notes the workshop shared. */
export function RepairTimeline({
  status,
  events,
}: {
  status: RepairStatus
  events: RepairEvent[]
}) {
  const current = REPAIR_STATUSES.indexOf(status)
  return (
    <div className="space-y-5">
      <ol className="grid gap-2 sm:grid-cols-6" aria-label="Repair progress">
        {REPAIR_STATUSES.map((s, i) => (
          <li
            key={s}
            aria-current={i === current ? 'step' : undefined}
            className={cn(
              'flex items-center gap-2 rounded-xl border border-glass-border p-2.5 text-xs font-medium sm:flex-col sm:text-center',
              i < current && 'border-[#a3e635]/25 bg-[#a3e635]/10 text-gb-text',
              i === current &&
                'bg-linear-120 from-[#7c3aed] to-[#2563eb] text-white shadow-[0_8px_24px_-10px_rgb(124_58_237/0.8)]',
              i > current && 'bg-surface-2 text-fg-muted',
            )}
          >
            <span aria-hidden className="font-heading text-xs leading-tight">
              {i < current ? '✓' : i + 1}
            </span>
            <span>
              {repairStatusLabel[s]}
              <span className="sr-only">
                {i < current ? ' (done)' : i === current ? ' (current)' : ''}
              </span>
            </span>
          </li>
        ))}
      </ol>
      <ul className="space-y-2" aria-label="Updates">
        {[...events].reverse().map((e, i) => (
          <li key={i} className="rounded-2xl border border-glass-border bg-surface p-3 text-sm">
            <p className="font-display text-xs uppercase">
              {repairStatusLabel[e.status]} ·{' '}
              <time dateTime={e.createdAt}>{formatDate(e.createdAt)}</time>
            </p>
            {e.note ? <p className="mt-1">{e.note}</p> : null}
          </li>
        ))}
      </ul>
    </div>
  )
}
