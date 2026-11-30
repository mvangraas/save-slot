import Link from 'next/link'
import { Icon, type IconName } from '@/components/ui/Icon'
import { cn } from '@/lib/cn'
import type { NavItem } from '@/config/site'

const NAV_CATEGORIES = ['apple', 'gaming', 'consoles']

/**
 * Whether a nav link is the current page. Links with ?category= (Apple, Gaming, Consoles)
 * match that category on /shop; the plain Shop link is active for the rest of the shop.
 */
export function isActive(href: string, pathname: string | null, category: string | null = null) {
  if (!pathname) return false
  const [path, query] = href.split('?')
  const hrefCategory = query ? new URLSearchParams(query).get('category') : null
  if (hrefCategory) return pathname === path && category === hrefCategory
  if (path === '/') return pathname === '/'
  const inSection = pathname === path || pathname.startsWith(`${path}/`)
  if (path === '/shop' && pathname === '/shop' && category && NAV_CATEGORIES.includes(category)) {
    return false
  }
  return inSection
}

const icons: Record<string, IconName> = {
  '/': 'home',
  '/games': 'cartridge',
  '/shop': 'bag',
  '/shop?category=apple': 'phone',
  '/shop?category=gaming': 'gamepad',
  '/shop?category=consoles': 'monitor',
  '/account': 'user',
  '/about': 'info',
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
export function DesktopNavList({
  items,
  pathname,
  category = null,
}: {
  items: NavItem[]
  pathname: string | null
  category?: string | null
}) {
  return (
    <ul className="flex items-center gap-0.5">
      {items.map((item) => {
        const active = isActive(item.href, pathname, category)
        return (
          <li key={item.href} className={item.xlOnly ? 'hidden xl:block' : undefined}>
            <Link
              href={item.href}
              aria-current={active ? 'page' : undefined}
              className={cn(
                'group relative inline-flex min-h-10 items-center rounded-lg px-2.5 text-[0.9375rem] font-medium whitespace-nowrap transition-colors duration-200 xl:px-3.5',
                active ? 'text-fg' : 'text-fg-muted hover:text-fg',
              )}
            >
              {item.label}
              <span
                aria-hidden
                className={cn(
                  'absolute inset-x-2.5 -bottom-[13px] h-0.5 origin-center rounded-full bg-primary shadow-[0_0_12px_rgb(120_0_255/0.9)] transition-transform duration-300',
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
export function BottomNavList({
  items,
  pathname,
  category = null,
}: {
  items: NavItem[]
  pathname: string | null
  category?: string | null
}) {
  return (
    <ul className="grid grid-cols-5 px-1">
      {items.map((item) => {
        const active = isActive(item.href, pathname, category)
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
                    'bg-primary/25 text-primary-soft shadow-[0_0_18px_-4px_rgb(120_0_255/0.8)]',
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
