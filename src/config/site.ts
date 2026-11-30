export const site = {
  name: 'Save Slot',
  tagline: 'Upgrade je wereld.',
  description:
    'Apple, gaming en spelcomputers, professionele reparaties en een Game Boy-archief voor verzamelaars. Alles op één plek.',
  disclaimer:
    'Save Slot is een zelfstandige winkel en niet verbonden aan Apple, Sony, Microsoft, Samsung of Nintendo. Genoemde merk- en productnamen zijn eigendom van hun respectieve eigenaren.',
} as const

export type NavItem = {
  href: string
  label: string
  short: string
  /** Only shown in the desktop header from the xl breakpoint (it gets crowded below). */
  xlOnly?: boolean
}

/** Mobile bottom bar: exactly five buttons. */
export const primaryNav: NavItem[] = [
  { href: '/', label: 'Home', short: 'Home' },
  { href: '/shop', label: 'Shop', short: 'Shop' },
  { href: '/repairs', label: 'Reparaties', short: 'Reparaties' },
  { href: '/contact', label: 'Contact', short: 'Contact' },
  { href: '/account', label: 'Account', short: 'Account' },
]

/** Desktop header. Items marked xlOnly appear from the xl breakpoint (it gets crowded below). */
export const desktopNav: NavItem[] = [
  { href: '/', label: 'Home', short: 'Home' },
  { href: '/shop', label: 'Shop', short: 'Shop' },
  { href: '/shop?category=apple', label: 'Apple', short: 'Apple' },
  { href: '/shop?category=gaming', label: 'Gaming', short: 'Gaming' },
  { href: '/shop?category=consoles', label: 'Consoles', short: 'Consoles' },
  { href: '/repairs', label: 'Reparaties', short: 'Reparaties' },
  { href: '/about', label: 'Over ons', short: 'Over ons', xlOnly: true },
  { href: '/contact', label: 'Contact', short: 'Contact', xlOnly: true },
]

/** The Game Boy collector tools, kept as an extra. */
export const retroNav: NavItem[] = [
  { href: '/games', label: 'Game Boy-archief', short: 'Archief' },
  { href: '/collection', label: 'Mijn collectie', short: 'Collectie' },
  { href: '/wishlist', label: 'Wishlist', short: 'Wishlist' },
  { href: '/stats', label: 'Statistieken', short: 'Stats' },
  { href: '/achievements', label: 'Stickers', short: 'Stickers' },
  { href: '/news', label: 'Nieuws', short: 'Nieuws' },
]

/** Personal pages, linked from the collection page (handy on mobile). */
export const myNav: NavItem[] = [
  { href: '/collection', label: 'Collection', short: 'Mine' },
  { href: '/wishlist', label: 'Wishlist', short: 'Wish' },
  { href: '/stats', label: 'Stats', short: 'Stats' },
  { href: '/achievements', label: 'Stickers', short: 'Stickers' },
]

export const platformNav: NavItem[] = [
  { href: '/gb', label: 'Game Boy', short: 'GB' },
  { href: '/gbc', label: 'Game Boy Color', short: 'GBC' },
]
