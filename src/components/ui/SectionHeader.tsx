import Link from 'next/link'
import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'
import { Icon } from './Icon'

/** Eyebrow + title (+ optional "see all" link) used above every homepage section. */
export function SectionHeader({
  id,
  eyebrow,
  title,
  description,
  link,
  className,
}: {
  id: string
  eyebrow?: string
  title: ReactNode
  description?: ReactNode
  link?: { href: string; label: string }
  className?: string
}) {
  return (
    <div className={cn('mb-8 flex flex-wrap items-end justify-between gap-4', className)}>
      <div className="max-w-2xl space-y-2">
        {eyebrow ? <p className="text-gradient eyebrow">{eyebrow}</p> : null}
        <h2 id={id} className="font-heading text-2xl leading-tight sm:text-4xl">
          {title}
        </h2>
        {description ? <p className="text-fg-muted">{description}</p> : null}
      </div>
      {link ? (
        <Link
          href={link.href}
          className="group inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-fg-muted transition-colors hover:text-fg"
        >
          {link.label}
          <Icon
            name="arrowRight"
            className="size-4 transition-transform duration-300 group-hover:translate-x-1"
          />
        </Link>
      ) : null}
    </div>
  )
}
