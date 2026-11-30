import { Suspense } from 'react'
import { primaryNav } from '@/config/site'
import { ActiveBottomNav } from './ActiveNav'
import { BottomNavList } from './NavList'

export function BottomNav() {
  return (
    <nav
      aria-label="Snelmenu"
      className="fixed inset-x-2 bottom-2 z-40 rounded-2xl border-glass-border glass !bg-surface/95 pb-[env(safe-area-inset-bottom)] shadow-[0_20px_50px_-20px_rgb(0_0_0/0.9)] lg:hidden"
    >
      <Suspense fallback={<BottomNavList items={primaryNav} pathname={null} />}>
        <ActiveBottomNav items={primaryNav} />
      </Suspense>
    </nav>
  )
}
