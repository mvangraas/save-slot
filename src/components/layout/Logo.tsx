import Link from 'next/link'
import { cn } from '@/lib/cn'

/** Original pixel mark: a cartridge with a save-heart. Not based on any Nintendo artwork. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 12 14"
      aria-hidden
      shapeRendering="crispEdges"
      className={cn('h-7 w-6', className)}
    >
      <path fill="var(--color-shell-300)" d="M0 0h10v1h1v1h1v12H0z" />
      <path fill="var(--color-shell-600)" d="M1 1h8v1H1zM1 3h8v1H1z" />
      <path fill="var(--color-lcd-200)" d="M2 5h8v7H2z" />
      <path fill="var(--color-lcd-900)" d="M4 7h1v1h1V7h1v2H6v1H5V9H4z" />
    </svg>
  )
}

export function Logo({ className }: { className?: string }) {
  return (
    <Link
      href="/"
      className={cn('group inline-flex min-h-11 shrink-0 items-center gap-2.5', className)}
    >
      <span className="relative grid size-9 place-items-center rounded-xl border border-glass-border bg-surface-2/80 shadow-[0_0_24px_-6px_rgb(139_92_246/0.6)] transition-shadow duration-300 group-hover:shadow-[0_0_30px_-4px_rgb(34_211_238/0.7)]">
        <LogoMark className="h-[1.375rem] w-[1.125rem]" />
      </span>
      <span className="font-pixel text-[0.75rem] leading-none tracking-tight">
        <span className="text-gb-text">SAVE</span>
        <span className="text-fg">SLOT</span>
      </span>
    </Link>
  )
}
