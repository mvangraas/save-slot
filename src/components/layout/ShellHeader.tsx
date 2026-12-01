import { Suspense } from 'react'
import { desktopNav } from '@/config/site'
import { CartButton } from '@/components/shop/CartButton'
import { ActiveDesktopNav } from './ActiveNav'
import { Logo } from './Logo'
import { MobileMenu, MobileMenuFallback } from './MobileMenu'
import { DesktopNavList } from './NavList'
import { SearchButton } from './SearchButton'
import { UserSlot, UserSlotFallback } from './UserSlot'

export function ShellHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-glass-border bg-bg/90 backdrop-blur-xl">
      <div className="relative mx-auto flex h-[4.5rem] max-w-6xl items-center gap-2 px-4 sm:px-6">
        <Logo />
        <nav aria-label="Hoofdmenu" className="hidden flex-1 justify-center lg:flex">
          <Suspense fallback={<DesktopNavList items={desktopNav} pathname={null} />}>
            <ActiveDesktopNav items={desktopNav} />
          </Suspense>
        </nav>
        <div className="ml-auto flex items-center gap-2 lg:ml-0">
          <div className="hidden items-center gap-2 lg:flex">
            <SearchButton />
            <Suspense fallback={<UserSlotFallback />}>
              <UserSlot />
            </Suspense>
          </div>
          <CartButton />
          <Suspense fallback={<MobileMenuFallback />}>
            <MobileMenu />
          </Suspense>
        </div>
      </div>
    </header>
  )
}
