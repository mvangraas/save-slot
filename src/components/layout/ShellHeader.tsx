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
    <header className="sticky top-0 z-40 border-b border-glass-border bg-bg/85 backdrop-blur-xl backdrop-saturate-150">
      <div className="relative mx-auto flex h-16 max-w-7xl items-center gap-2 px-4 sm:px-6 lg:h-[4.5rem]">
        <Logo />
        <nav aria-label="Hoofdmenu" className="ml-4 hidden flex-1 justify-center lg:flex">
          <Suspense fallback={<DesktopNavList items={desktopNav} pathname={null} />}>
            <ActiveDesktopNav items={desktopNav} />
          </Suspense>
        </nav>
        <div className="ml-auto flex items-center gap-0.5 lg:ml-0">
          <SearchButton />
          <Suspense fallback={<UserSlotFallback />}>
            <UserSlot />
          </Suspense>
          <CartButton />
          <Suspense fallback={<MobileMenuFallback />}>
            <MobileMenu />
          </Suspense>
        </div>
      </div>
    </header>
  )
}
