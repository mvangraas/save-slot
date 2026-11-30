'use client'

import { usePathname, useSearchParams } from 'next/navigation'
import type { NavItem } from '@/config/site'
import { BottomNavList, DesktopNavList } from './NavList'

export function ActiveDesktopNav({ items }: { items: NavItem[] }) {
  return (
    <DesktopNavList
      items={items}
      pathname={usePathname()}
      category={useSearchParams().get('category')}
    />
  )
}

export function ActiveBottomNav({ items }: { items: NavItem[] }) {
  return (
    <BottomNavList
      items={items}
      pathname={usePathname()}
      category={useSearchParams().get('category')}
    />
  )
}
