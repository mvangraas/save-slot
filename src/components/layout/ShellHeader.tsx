import Link from 'next/link'
import { Suspense } from 'react'
import { desktopNav, platformNav } from '@/config/site'
import { CartButton } from '@/components/shop/CartButton'
import { ActiveDesktopNav } from './ActiveNav'
import { Logo } from './Logo'
import { MobileMenu, MobileMenuFallback } from './MobileMenu'
import { DesktopNavList } from './NavList'
import { ThemeToggle } from './ThemeToggle'
import { UserSlot, UserSlotFallback } from './UserSlot'

export function ShellHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-glass-border bg-bg/85 backdrop-blur-xl backdrop-saturate-150">
      <div className="relative mx-auto flex h-16 max-w-6xl items-center gap-3 px-4 sm:px-6">
        <Logo />
        <nav aria-label="Main" className="ml-6 hidden lg:block">
          <Suspense fallback={<DesktopNavList items={desktopNav} pathname={null} />}>
            <ActiveDesktopNav items={desktopNav} />
          </Suspense>
        </nav>
        <div className="ml-auto flex items-center gap-1">
          <nav aria-label="Platforms" className="mr-1 hidden 2xl:block">
            <ul className="flex gap-1">
              {platformNav.map((p) => (
                <li key={p.href}>
                  <Link
                    href={p.href}
                    className={
                      'inline-flex min-h-8 items-center rounded-full border border-glass-border px-2.5 font-pixel text-[0.5625rem] transition-colors hover:bg-fg/[0.06] ' +
                      (p.href === '/gb' ? 'text-gb-text' : 'text-gbc-text')
                    }
                    aria-label={p.label}
                  >
                    {p.short}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <ThemeToggle className="hidden sm:inline-flex" />
          <CartButton />
          <Suspense fallback={<UserSlotFallback />}>
            <UserSlot />
          </Suspense>
          <Suspense fallback={<MobileMenuFallback />}>
            <MobileMenu />
          </Suspense>
        </div>
      </div>
      {/* neon hairline */}
      <div
        aria-hidden
        className="h-px bg-linear-90 from-transparent via-[rgb(139_92_246/0.5)] to-transparent"
      />
    </header>
  )
}
