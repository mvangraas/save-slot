import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'

type Props = {
  /** Page number printed in the corner, like an instruction booklet. */
  number: number
  title: string
  id?: string
  children: ReactNode
  className?: string
}

/** A numbered "instruction booklet" section. */
export function ManualSection({ number, title, id, children, className }: Props) {
  const headingId = `${id ?? `manual-${number}`}-title`
  return (
    <section
      id={id}
      aria-labelledby={headingId}
      className={cn('relative card p-5 sm:p-7', className)}
    >
      <div className="mb-4 flex items-baseline gap-3 border-b border-line pb-3">
        <span aria-hidden className="font-mono text-sm text-gbc-text">
          {String(number).padStart(2, '0')}
        </span>
        <h2 id={headingId} className="font-heading text-base">
          {title}
        </h2>
      </div>
      <div className="text-[0.9375rem]">{children}</div>
    </section>
  )
}
