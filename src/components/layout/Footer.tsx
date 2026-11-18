import Link from 'next/link'
import { site } from '@/config/site'
import { LogoMark } from './Logo'
import { EffectsToggle } from './EffectsToggle'
import { SoundToggle } from './SoundToggle'

const columns = [
  {
    title: 'Explore',
    links: [
      { href: '/games', label: 'All games' },
      { href: '/gb', label: 'Game Boy' },
      { href: '/gbc', label: 'Game Boy Color' },
      { href: '/news', label: 'News' },
      { href: '/achievements', label: 'Stickers' },
    ],
  },
  {
    title: 'Shop & service',
    links: [
      { href: '/shop', label: 'Shop' },
      { href: '/repairs', label: 'Repair service' },
      { href: '/repairs/status', label: 'Repair status' },
      { href: '/shop/cart', label: 'Cart' },
      { href: '/contact', label: 'Contact' },
    ],
  },
  {
    title: 'Your save file',
    links: [
      { href: '/collection', label: 'Collection' },
      { href: '/wishlist', label: 'Wishlist' },
      { href: '/stats', label: 'Stats' },
      { href: '/settings', label: 'Settings' },
    ],
  },
  {
    title: 'Info',
    links: [
      { href: '/about', label: 'About & sources' },
      { href: '/legal/terms', label: 'Terms' },
      { href: '/legal/privacy', label: 'Privacy' },
      { href: '/legal/shipping-returns', label: 'Shipping & returns' },
      { href: '/legal/warranty', label: 'Warranty' },
    ],
  },
]

export function Footer() {
  return (
    <footer className="relative mt-24 border-t border-glass-border bg-surface/40 pb-28 backdrop-blur lg:pb-10">
      <div
        aria-hidden
        className="absolute inset-x-0 -top-px h-px bg-linear-90 from-transparent via-[rgb(34_211_238/0.45)] to-transparent"
      />
      <div className="mx-auto grid max-w-6xl gap-10 px-4 pt-14 sm:px-6 lg:grid-cols-[1.3fr_2fr]">
        <div className="space-y-4">
          <div className="flex items-center gap-2.5">
            <LogoMark className="h-[1.375rem] w-[1.125rem]" />
            <p className="font-pixel text-[0.75rem]">
              <span className="text-gb-text">SAVE</span>SLOT
            </p>
          </div>
          <p className="max-w-sm text-sm text-fg-muted">
            {site.tagline} The collector archive for every Game Boy and Game Boy Color cartridge.
          </p>
          <div className="flex flex-col items-start">
            <EffectsToggle />
            <SoundToggle />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
          {columns.map((col) => (
            <nav key={col.title} aria-label={col.title}>
              <p className="mb-3 eyebrow">{col.title}</p>
              <ul className="space-y-0.5 text-sm">
                {col.links.map((l) => (
                  <li key={l.href}>
                    <Link
                      href={l.href}
                      className="inline-flex min-h-9 items-center text-fg-muted transition-colors hover:text-fg"
                    >
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
      </div>
      <div className="mx-auto mt-10 max-w-6xl px-4 sm:px-6">
        <p className="border-t border-line pt-6 text-xs text-fg-muted">{site.disclaimer}</p>
      </div>
    </footer>
  )
}
