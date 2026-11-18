'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useId, useRef, useState } from 'react'
import { Icon } from '@/components/ui/Icon'
import { desktopNav, platformNav } from '@/config/site'
import { cn } from '@/lib/cn'
import { isActive, navIcon } from './NavList'
import { ThemeToggle } from './ThemeToggle'

const extra = [
  { href: '/news', label: 'News' },
  { href: '/about', label: 'About & sources' },
]

/** Header menu for phones and tablets: a sheet that slides down under the header. */
export function MobileMenu() {
  const [openAt, setOpenAt] = useState<string | null>(null)
  const pathname = usePathname()
  // Closes itself on navigation: it is only "open" for the path it was opened on.
  const open = openAt !== null && openAt === pathname
  const id = useId()
  const button = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpenAt(null)
        button.current?.focus()
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open])

  return (
    <div className="lg:hidden">
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpenAt(open ? null : pathname)}
        className="inline-flex size-11 items-center justify-center rounded-xl text-fg-muted transition-colors hover:bg-fg/[0.06] hover:text-fg"
      >
        <Icon name={open ? 'close' : 'menu'} />
        <span className="sr-only">{open ? 'Close menu' : 'Open menu'}</span>
      </button>
      {open ? (
        <>
          <button
            type="button"
            aria-hidden
            tabIndex={-1}
            onClick={() => setOpenAt(null)}
            className="absolute inset-x-0 top-full z-30 h-dvh cursor-default bg-shell-950/55 backdrop-blur-sm transition-opacity duration-300 starting:opacity-0"
          />
          <nav
            id={id}
            aria-label="Menu"
            className="absolute inset-x-2 top-[calc(100%+0.5rem)] z-40 max-h-[calc(100dvh-6rem)] overflow-y-auto rounded-2xl glass !bg-surface p-3 shadow-[0_30px_80px_-30px_rgb(0_0_0/0.9)] transition-[opacity,transform] duration-300 ease-out starting:-translate-y-2 starting:opacity-0"
          >
            <ul className="grid gap-1 sm:grid-cols-2">
              {[...desktopNav, ...extra].map((item) => {
                const active = isActive(item.href, pathname)
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={() => setOpenAt(null)}
                      aria-current={active ? 'page' : undefined}
                      className={cn(
                        'flex min-h-12 items-center gap-3 rounded-xl px-3 font-medium transition-colors',
                        active
                          ? 'bg-fg/[0.08] text-fg'
                          : 'text-fg-muted hover:bg-fg/[0.05] hover:text-fg',
                      )}
                    >
                      <span
                        aria-hidden
                        className={cn(
                          'grid size-8 place-items-center rounded-lg border border-glass-border',
                          active ? 'text-[#c4b5fd]' : 'text-fg-muted',
                        )}
                      >
                        <Icon name={navIcon(item.href)} className="size-4" />
                      </span>
                      {item.label}
                    </Link>
                  </li>
                )
              })}
            </ul>
            <div className="mt-3 flex gap-2 border-t border-line pt-3">
              {platformNav.map((p) => (
                <Link
                  key={p.href}
                  href={p.href}
                  onClick={() => setOpenAt(null)}
                  className={cn(
                    'flex min-h-11 flex-1 items-center justify-center rounded-xl border border-glass-border text-sm font-semibold',
                    p.href === '/gb' ? 'text-gb-text' : 'text-gbc-text',
                  )}
                >
                  {p.label}
                </Link>
              ))}
              <ThemeToggle className="border border-glass-border sm:hidden" />
            </div>
          </nav>
        </>
      ) : null}
    </div>
  )
}

/** Same button, shown until the client menu (which reads the path) has rendered. */
export function MobileMenuFallback() {
  return (
    <div className="lg:hidden">
      <button
        type="button"
        aria-expanded={false}
        className="inline-flex size-11 items-center justify-center rounded-xl text-fg-muted"
      >
        <Icon name="menu" />
        <span className="sr-only">Open menu</span>
      </button>
    </div>
  )
}
