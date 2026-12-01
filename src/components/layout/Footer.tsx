import Link from 'next/link'
import { readShopConfig } from '@/config/shop'
import { site } from '@/config/site'
import { Icon, type IconName } from '@/components/ui/Icon'
import { cacheLife } from 'next/cache'
import { LogoMark, Wordmark } from './Logo'
import { EffectsToggle } from './EffectsToggle'
import { SoundToggle } from './SoundToggle'
import { ThemeToggle } from './ThemeToggle'

const columns = [
  {
    title: 'Shop',
    links: [
      { href: '/shop', label: 'Alle producten' },
      { href: '/shop?category=apple', label: 'Apple' },
      { href: '/shop?category=gaming', label: 'Gaming' },
      { href: '/shop?category=consoles', label: 'Spelcomputers' },
      { href: '/shop?category=accessoires', label: 'Accessoires' },
      { href: '/shop?category=retro', label: 'Retro & Game Boy' },
    ],
  },
  {
    title: 'Klantenservice',
    links: [
      { href: '/contact', label: 'Contact' },
      { href: '/repairs', label: 'Reparaties' },
      { href: '/repairs/status', label: 'Reparatiestatus' },
      { href: '/legal/shipping-returns', label: 'Verzenden & retourneren' },
      { href: '/legal/warranty', label: 'Garantie' },
    ],
  },
  {
    title: 'Over Save Slot',
    links: [
      { href: '/about', label: 'Over ons' },
      { href: '/games', label: 'Game Boy-archief' },
      { href: '/collection', label: 'Mijn collectie' },
      { href: '/news', label: 'Nieuws' },
    ],
  },
  {
    title: 'Juridisch',
    links: [
      { href: '/legal/terms', label: 'Algemene voorwaarden' },
      { href: '/legal/privacy', label: 'Privacybeleid' },
      { href: '/legal/shipping-returns', label: 'Retourbeleid' },
    ],
  },
]

const socialIcon: Record<string, IconName> = {
  Instagram: 'instagram',
  Facebook: 'facebook',
  YouTube: 'youtube',
  TikTok: 'external',
}

/** The current year, cached for a day (no request-time data needed). */
async function currentYear() {
  'use cache'
  cacheLife('days')
  return new Date().getFullYear()
}

export async function Footer() {
  const year = await currentYear()
  const cfg = readShopConfig()
  const b = cfg.business
  return (
    <footer className="relative mt-24 border-t border-line pb-10">
      <div
        aria-hidden
        className="absolute inset-x-0 -top-px h-px bg-linear-90 from-transparent via-[rgb(46_230_198/0.4)] to-transparent"
      />
      <div className="mx-auto grid max-w-6xl gap-10 px-4 pt-14 sm:px-6 lg:grid-cols-[1.2fr_2.2fr]">
        <div className="space-y-5">
          <div className="flex items-center gap-2.5">
            <LogoMark className="h-8 w-7" />
            <Wordmark />
          </div>
          <p className="eyebrow !tracking-[0.3em]">{site.tagline}</p>
          <p className="max-w-sm text-sm text-fg-muted">{site.description}</p>
          {b ? (
            <address className="space-y-1.5 text-sm text-fg-muted not-italic">
              <p className="font-semibold text-fg">{b.legalName}</p>
              <p className="flex items-start gap-2">
                <Icon name="pin" className="mt-0.5 size-4" />
                {b.address}
              </p>
              {b.phone ? (
                <p className="flex items-center gap-2">
                  <Icon name="call" className="size-4" />
                  <a href={`tel:${b.phone.replace(/\s/g, '')}`} className="hover:text-fg">
                    {b.phone}
                  </a>
                </p>
              ) : null}
              <p className="flex items-center gap-2">
                <Icon name="mail" className="size-4" />
                <a href={`mailto:${b.email}`} className="hover:text-fg">
                  {b.email}
                </a>
              </p>
              <p>KvK {b.kvk}</p>
            </address>
          ) : (
            <p className="text-sm text-fg-muted">
              Vragen?{' '}
              <Link href="/contact" className="text-primary-soft underline">
                Neem contact op
              </Link>
              .
            </p>
          )}
          {cfg.socials.length > 0 ? (
            <ul className="flex gap-2" aria-label="Social media">
              {cfg.socials.map((s) => (
                <li key={s.name}>
                  <a
                    href={s.url}
                    rel="noopener noreferrer"
                    target="_blank"
                    className="grid size-10 place-items-center rounded-full border border-glass-border text-fg-muted transition-colors hover:border-primary hover:text-fg"
                  >
                    <Icon name={socialIcon[s.name]} className="size-4" />
                    <span className="sr-only">{s.name}</span>
                  </a>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
        <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
          {columns.map((col) => (
            <nav key={col.title} aria-label={col.title}>
              <p className="mb-3 eyebrow">{col.title}</p>
              <ul className="space-y-0.5 text-sm">
                {col.links.map((l) => (
                  <li key={l.label}>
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
        <div className="flex flex-col gap-4 border-t border-line pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-fg-muted">
            <Wordmark className="text-[0.6875rem]" /> · © {year}
          </p>
          <p className="text-sm text-fg-muted">Jouw voortgang is opgeslagen.</p>
        </div>
        <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="max-w-3xl text-xs text-fg-muted">{site.disclaimer}</p>
          <div className="flex flex-wrap items-center gap-x-4">
            <ThemeToggle />
            <EffectsToggle />
            <SoundToggle />
          </div>
        </div>
      </div>
    </footer>
  )
}
