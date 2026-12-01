'use client'

import Link from 'next/link'
import { usePathname, useSearchParams } from 'next/navigation'
import { useEffect, useId, useRef, useState } from 'react'
import { Icon } from '@/components/ui/Icon'
import { categoryNav, desktopNav, retroNav } from '@/config/site'
import { cn } from '@/lib/cn'
import { isActive, navIcon } from './NavList'
import { ThemeToggle } from './ThemeToggle'

const extra = [
  ...categoryNav,
  { href: '/shop/cart', label: 'Winkelwagen', short: 'Winkelwagen' },
  { href: '/account', label: 'Mijn account', short: 'Account' },
]

/** Header menu for phones and tablets: a sheet that slides down under the header. */
export function MobileMenu() {
  const [openAt, setOpenAt] = useState<string | null>(null)
  const pathname = usePathname()
  const category = useSearchParams().get('category')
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
        className="inline-flex size-11 items-center justify-center rounded-xl border border-line bg-surface text-fg transition-colors hover:border-primary hover:text-primary"
      >
        <Icon name={open ? 'close' : 'menu'} />
        <span className="sr-only">{open ? 'Menu sluiten' : 'Menu openen'}</span>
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
            <form role="search" action="/shop" className="mb-3 flex gap-2">
              <label htmlFor={`${id}-q`} className="sr-only">
                Zoek in de shop
              </label>
              <input
                id={`${id}-q`}
                name="q"
                type="search"
                placeholder="Zoek een product"
                className="min-h-11 flex-1 rounded-xl border border-line bg-bg px-3 text-base text-fg placeholder:text-fg-muted"
              />
              <button
                type="submit"
                className="grid size-11 place-items-center rounded-xl bg-primary text-on-primary"
              >
                <Icon name="search" />
                <span className="sr-only">Zoeken</span>
              </button>
            </form>
            <ul className="grid gap-1 sm:grid-cols-2">
              {[...desktopNav, ...extra].map((item) => {
                const active = isActive(item.href, pathname, category)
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
                          active ? 'border-primary/50 text-primary-soft' : 'text-fg-muted',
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
            <p className="mt-4 border-t border-line px-3 pt-4 eyebrow">Game Boy-archief</p>
            <ul className="mt-1 grid grid-cols-2 gap-1">
              {retroNav.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={() => setOpenAt(null)}
                    aria-current={isActive(item.href, pathname) ? 'page' : undefined}
                    className="flex min-h-11 items-center rounded-xl px-3 text-sm text-fg-muted transition-colors hover:bg-fg/[0.05] hover:text-fg aria-[current=page]:text-fg"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
            <div className="mt-3 flex items-center justify-between border-t border-line px-1 pt-3">
              <span className="px-2 text-sm text-fg-muted">Thema</span>
              <ThemeToggle className="border border-glass-border" />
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
        className="inline-flex size-11 items-center justify-center rounded-xl border border-line bg-surface text-fg transition-colors hover:border-primary hover:text-primary"
      >
        <Icon name="menu" />
        <span className="sr-only">Menu openen</span>
      </button>
    </div>
  )
}
