import Link from 'next/link'
import { Icon, type IconName } from '@/components/ui/Icon'
import { cn } from '@/lib/cn'
import type { NavItem } from '@/config/site'

export function isActive(href: string, pathname: string | null) {
  if (!pathname) return false
  return href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(`${href}/`)
}

const icons: Record<string, IconName> = {
  '/': 'home',
  '/games': 'gamepad',
  '/shop': 'bag',
  '/repairs': 'wrench',
  '/collection': 'library',
  '/wishlist': 'heart',
  '/stats': 'chart',
  '/achievements': 'star',
  '/contact': 'mail',
  '/news': 'news',
  '/gb': 'cartridge',
  '/gbc': 'cartridge',
}
export const navIcon = (href: string): IconName => icons[href] ?? 'arrowRight'

/** Desktop header links. Pure, so it can render as the Suspense fallback too. */
export function DesktopNavList({ items, pathname }: { items: NavItem[]; pathname: string | null }) {
  return (
    <ul className="flex items-center gap-0.5">
      {items.map((item) => {
        const active = isActive(item.href, pathname)
        return (
          <li key={item.href} className={item.xlOnly ? 'hidden xl:block' : undefined}>
            <Link
              href={item.href}
              aria-current={active ? 'page' : undefined}
              className={cn(
                'group relative inline-flex min-h-10 items-center rounded-lg px-2.5 text-sm font-medium whitespace-nowrap transition-colors duration-200 xl:px-3',
                active ? 'bg-fg/[0.07] text-fg' : 'text-fg-muted hover:bg-fg/[0.04] hover:text-fg',
              )}
            >
              {item.label}
              <span
                aria-hidden
                className={cn(
                  'absolute inset-x-3 -bottom-[13px] h-px origin-center bg-linear-90 from-transparent via-[#a78bfa] to-transparent transition-transform duration-300',
                  active ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-50',
                )}
              />
            </Link>
          </li>
        )
      })}
    </ul>
  )
}

/** Mobile bottom tab bar with icons. */
export function BottomNavList({ items, pathname }: { items: NavItem[]; pathname: string | null }) {
  return (
    <ul className="grid grid-cols-5 px-1">
      {items.map((item) => {
        const active = isActive(item.href, pathname)
        return (
          <li key={item.href}>
            <Link
              href={item.href}
              aria-current={active ? 'page' : undefined}
              className={cn(
                'relative flex min-h-15 flex-col items-center justify-center gap-1 text-[0.6875rem] font-medium transition-colors',
                active ? 'text-fg' : 'text-fg-muted hover:text-fg',
              )}
            >
              <span
                aria-hidden
                className={cn(
                  'grid h-7 w-12 place-items-center rounded-full transition-all duration-300',
                  active &&
                    'bg-linear-120 from-[#7c3aed]/35 to-[#2563eb]/35 text-[#c4b5fd] shadow-[0_0_18px_-4px_rgb(139_92_246/0.8)]',
                )}
              >
                <Icon name={navIcon(item.href)} className="size-[1.15rem]" />
              </span>
              <span>{item.short}</span>
            </Link>
          </li>
        )
      })}
    </ul>
  )
}
