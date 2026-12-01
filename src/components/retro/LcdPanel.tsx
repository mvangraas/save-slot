import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'
import type { Platform } from '@/lib/types'

type Props = {
  children: ReactNode
  /** gb = green phosphor display · gbc = violet display */
  tone?: Platform
  scanlines?: boolean
  /** Small label above the screen, like the bezel text on a handheld. */
  bezelLabel?: string
  className?: string
  screenClassName?: string
  as?: 'section' | 'div' | 'aside'
  'aria-labelledby'?: string
}

/**
 * A "screen inside a bezel": a glass frame around a dark display. The text colours inside are
 * remapped per tone in globals.css ([data-tone]), so contrast holds in both themes.
 */
export function LcdPanel({
  children,
  tone = 'gb',
  scanlines = true,
  bezelLabel,
  className,
  screenClassName,
  as: Tag = 'div',
  ...rest
}: Props) {
  return (
    <Tag
      className={cn(
        'relative rounded-3xl border border-glass-border bg-surface/70 p-2 shadow-[var(--shadow-card)] backdrop-blur-xl sm:p-2.5',
        className,
      )}
      {...rest}
    >
      {bezelLabel ? (
        <div className="flex items-center gap-3 px-3 pt-1.5 pb-2.5 eyebrow">
          <span
            aria-hidden
            className={cn(
              'size-1.5 animate-pulse-dot rounded-full',
              tone === 'gb' ? 'bg-[#a3e635]' : 'bg-[#2ee6c6]',
            )}
          />
          {bezelLabel}
          <span aria-hidden className="h-px flex-1 bg-linear-90 from-line to-transparent" />
        </div>
      ) : null}
      <div
        data-tone={tone}
        className={cn(
          'relative overflow-hidden rounded-[1.25rem] p-5 shadow-[inset_0_0_0_1px_rgb(255_255_255/0.06)] sm:p-7',
          tone === 'gb' ? 'bg-lcd-200 text-lcd-900' : 'bg-gbc-50 text-gbc-deep',
          scanlines && 'scanlines',
          screenClassName,
        )}
      >
        {/* screen glow */}
        <span
          aria-hidden
          className={cn(
            'pointer-events-none absolute -top-24 -left-16 size-72 rounded-full blur-3xl',
            tone === 'gb' ? 'bg-[rgb(163_230_53/0.14)]' : 'bg-[rgb(46_230_198/0.22)]',
          )}
        />
        <span
          aria-hidden
          className={cn(
            'pointer-events-none absolute -right-20 -bottom-24 size-72 rounded-full blur-3xl',
            tone === 'gb' ? 'bg-[rgb(34_211_238/0.08)]' : 'bg-[rgb(34_211_238/0.12)]',
          )}
        />
        <div className="relative z-[2]">{children}</div>
      </div>
    </Tag>
  )
}
