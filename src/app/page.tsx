import Link from 'next/link'
import { Suspense, type CSSProperties } from 'react'
import { MyCabinet } from '@/components/home/MyCabinet'
import { LatestNews } from '@/components/news/LatestNews'
import { CartridgeCard } from '@/components/retro/CartridgeCard'
import { PixelButton } from '@/components/retro/PixelButton'
import { PlatformBadge } from '@/components/retro/PlatformBadge'
import { ProductCard } from '@/components/shop/ProductCard'
import { Icon, type IconName } from '@/components/ui/Icon'
import { SectionHeader } from '@/components/ui/SectionHeader'
import { getFacets, searchGames } from '@/lib/catalog'
import { getFeaturedProducts } from '@/lib/shop'

const features: { href: string; icon: IconName; title: string; text: string }[] = [
  {
    href: '/games',
    icon: 'gamepad',
    title: 'Game catalogue',
    text: 'Every Game Boy and Game Boy Color release, with regions, features and fast search.',
  },
  {
    href: '/collection',
    icon: 'library',
    title: 'Collection tracker',
    text: 'Log the carts, boxes and manuals you own, with condition, photos and memories.',
  },
  {
    href: '/wishlist',
    icon: 'heart',
    title: 'Wishlist',
    text: 'Keep a list of grails with a priority and the most you want to pay.',
  },
  {
    href: '/stats',
    icon: 'chart',
    title: 'Stats & completion',
    text: 'See what is missing per platform and region, and track your backlog.',
  },
  {
    href: '/achievements',
    icon: 'star',
    title: 'Stickers',
    text: 'Unlock collector stickers as your shelf grows. Just for fun, no grind.',
  },
  {
    href: '/repairs',
    icon: 'wrench',
    title: 'Repair service',
    text: 'Screens, sound, buttons and save batteries. Get a price indication first.',
  },
]

export default async function HomePage() {
  const [facets, shelf] = await Promise.all([
    getFacets(),
    searchGames({ filters: {}, sort: 'year_asc', page: 1, pageSize: 8 }),
  ])
  const total = facets.platformCounts.gb + facets.platformCounts.gbc
  const hero = shelf.items.slice(0, 3)
  const stats = [
    { value: total.toLocaleString('en'), label: 'Games indexed' },
    { value: String(facets.publishers.length), label: 'Publishers' },
    {
      value: facets.yearMin && facets.yearMax ? `${facets.yearMin}–${facets.yearMax}` : '—',
      label: 'Release years',
    },
    { value: '3', label: 'Regions: EU · US · JP' },
  ]

  return (
    <div className="space-y-24 sm:space-y-32">
      {/* ---------------------------------------------------------------- Hero */}
      <section aria-labelledby="hero-title" className="relative">
        <div
          aria-hidden
          className="pointer-events-none absolute -top-40 left-1/2 -z-10 h-[34rem] w-[min(60rem,100%)] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgb(139_92_246/0.28),transparent)] blur-2xl"
        />
        <div className="grid items-center gap-14 lg:grid-cols-[1.3fr_1fr]">
          <div className="animate-pixel-in">
            <p className="inline-flex items-center gap-2 rounded-full glass px-3 py-1.5 text-xs font-medium text-fg-muted">
              <span className="size-1.5 animate-pulse-dot rounded-full bg-[#22d3ee]" />
              Game Boy &amp; Game Boy Color collector archive
            </p>
            <h1
              id="hero-title"
              className="mt-6 font-heading text-[2.6rem] leading-[1.02] sm:text-6xl lg:text-[4.25rem]"
            >
              Your Game Boy collection, <span className="text-gradient">saved.</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg text-fg-muted">
              Rediscover the games that started it all. Browse every release, track the cartridges
              you own, shop tested hardware and get your handheld repaired — all in one save slot.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-3">
              <PixelButton href="/collection" size="lg">
                Press start
                <Icon name="arrowRight" className="size-4" />
              </PixelButton>
              <PixelButton href="/games" size="lg" variant="secondary">
                Browse games
              </PixelButton>
            </div>
            <dl className="mt-12 grid max-w-xl grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-4">
              {stats.map((s) => (
                <div key={s.label}>
                  <dt className="text-xs text-fg-muted">{s.label}</dt>
                  <dd className="mt-1 font-heading text-xl whitespace-nowrap sm:text-2xl">
                    {s.value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          {/* Visual: real cartridges from the catalogue, floating over a glass stage. */}
          <div
            aria-hidden
            className="relative mx-auto h-[20rem] w-full max-w-sm overflow-hidden rounded-[2rem] sm:h-[26rem] sm:max-w-md sm:overflow-visible"
          >
            <div className="border-gradient absolute inset-6 rounded-[2rem] glass" />
            <div className="absolute top-1/2 left-1/2 size-64 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,rgb(34_211_238/0.35),transparent)] blur-xl" />
            {hero.map((g, i) => (
              <div
                key={g.id}
                className="absolute animate-float"
                style={
                  {
                    left: ['8%', '34%', '58%'][i],
                    top: ['24%', '14%', '28%'][i],
                    zIndex: i === 1 ? 2 : 1,
                    animationDelay: `${i * -2.2}s`,
                    '--float-rotate': ['-8deg', '2deg', '9deg'][i],
                  } as CSSProperties
                }
              >
                <CartridgeCard
                  title={g.title}
                  compat={g.compat}
                  year={g.firstReleaseYear}
                  size={i === 1 ? 'md' : 'sm'}
                />
              </div>
            ))}
            <div className="absolute bottom-8 left-1/2 z-10 flex -translate-x-1/2 items-center gap-3 rounded-2xl glass px-4 py-3 text-sm shadow-[0_20px_40px_-20px_rgb(0_0_0/0.9)]">
              <span className="grid size-8 place-items-center rounded-lg bg-[#a3e635]/15 text-[#a3e635]">
                <Icon name="check" className="size-4" />
              </span>
              <span>
                <span className="block font-pixel text-[0.5625rem] text-gb-text">SAVE OK</span>
                <span className="text-xs text-fg-muted">
                  {total.toLocaleString('en')} games on file
                </span>
              </span>
            </div>
          </div>
        </div>
      </section>

      <Suspense fallback={null}>
        <MyCabinet />
      </Suspense>

      {/* ---------------------------------------------------------- Platforms */}
      <section aria-labelledby="platforms-title" className="reveal">
        <SectionHeader
          id="platforms-title"
          eyebrow="Platforms"
          title="Two handhelds. One archive."
        />
        <div className="grid gap-5 sm:grid-cols-2">
          {(
            [
              {
                p: 'gb',
                href: '/gb',
                name: 'Game Boy',
                text: 'Four shades of green. Where it all began.',
                glow: 'from-[#a3e635]/25',
              },
              {
                p: 'gbc',
                href: '/gbc',
                name: 'Game Boy Color',
                text: 'Black dual-mode carts and clear colour-only carts.',
                glow: 'from-[#8b5cf6]/30',
              },
            ] as const
          ).map((x) => (
            <Link
              key={x.p}
              href={x.href}
              className="group relative card-hover overflow-hidden card p-7 sm:p-8"
            >
              <span
                aria-hidden
                className={`pointer-events-none absolute -top-20 -right-20 size-64 rounded-full bg-radial ${x.glow} to-transparent blur-2xl`}
              />
              <div className="relative flex items-start justify-between gap-4">
                <div>
                  <h3 className="font-heading text-2xl">{x.name}</h3>
                  <p className="mt-2 text-fg-muted">{x.text}</p>
                </div>
                <PlatformBadge platform={x.p} size="md" />
              </div>
              <div className="relative mt-8 flex items-end justify-between">
                <p>
                  <span className="font-heading text-4xl">
                    {facets.platformCounts[x.p].toLocaleString('en')}
                  </span>
                  <span className="ml-2 text-sm text-fg-muted">games</span>
                </p>
                <span className="inline-flex items-center gap-1.5 text-sm font-medium text-fg-muted transition-colors group-hover:text-fg">
                  Explore
                  <Icon
                    name="arrowRight"
                    className="size-4 transition-transform duration-300 group-hover:translate-x-1"
                  />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* ----------------------------------------------------------- Features */}
      <section aria-labelledby="features-title" className="reveal">
        <SectionHeader
          id="features-title"
          eyebrow="Collector toolkit"
          title="Everything your collection needs"
          description="Discover, collect, complete, play and remember — free tools built for Game Boy collectors."
        />
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((f) => (
            <li key={f.href}>
              <Link href={f.href} className="group flex h-full card-hover flex-col card p-6">
                <span className="grid size-11 place-items-center rounded-xl border border-glass-border bg-linear-135 from-[#7c3aed]/25 via-[#2563eb]/15 to-[#22d3ee]/20 text-[#c4b5fd] shadow-[0_0_24px_-8px_rgb(139_92_246/0.8)]">
                  <Icon name={f.icon} />
                </span>
                <h3 className="mt-5 font-heading text-lg">{f.title}</h3>
                <p className="mt-2 text-sm text-fg-muted">{f.text}</p>
                <span className="mt-auto inline-flex items-center gap-1 pt-5 text-sm font-medium text-gbc-text">
                  Open
                  <Icon
                    name="arrowRight"
                    className="size-4 transition-transform duration-300 group-hover:translate-x-1"
                  />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* -------------------------------------------------------------- Shop */}
      <Suspense fallback={null}>
        <FeaturedProducts />
      </Suspense>

      {/* ------------------------------------------------------------- Shelf */}
      <section aria-labelledby="shelf-title" className="reveal">
        <SectionHeader
          id="shelf-title"
          eyebrow="From the archive"
          title="On the shelf"
          link={{ href: '/games?sort=year_asc', label: 'The first cartridges' }}
        />
        <div className="relative overflow-hidden card px-4 pt-8 sm:px-6">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-linear-0 from-[rgb(139_92_246/0.14)] to-transparent"
          />
          {/* focusable so keyboard users can scroll the shelf */}
          <ul
            tabIndex={0}
            className="relative flex [scrollbar-width:thin] gap-5 overflow-x-auto pt-1 pb-8"
            aria-label="On the shelf"
          >
            {shelf.items.map((g) => (
              <li key={g.id}>
                <CartridgeCard
                  title={g.title}
                  compat={g.compat}
                  year={g.firstReleaseYear}
                  href={`/games/${g.slug}`}
                  size="sm"
                />
              </li>
            ))}
          </ul>
        </div>
      </section>

      <Suspense fallback={null}>
        <LatestNews />
      </Suspense>

      {/* -------------------------------------------------------------- CTA */}
      <section
        aria-labelledby="cta-title"
        className="border-gradient relative reveal overflow-hidden rounded-3xl bg-surface/70 px-6 py-14 text-center sm:px-12 sm:py-20"
      >
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_80%_at_50%_0%,rgb(139_92_246/0.25),transparent_70%)]"
        />
        <div className="relative">
          <p className="font-pixel text-[0.625rem] text-gb-text">PRESS START</p>
          <h2 id="cta-title" className="mx-auto mt-4 max-w-2xl font-heading text-3xl sm:text-5xl">
            Start your save file today
          </h2>
          <p className="mx-auto mt-4 max-w-lg text-fg-muted">
            Free to use. Your collection stays private unless you choose otherwise.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <PixelButton href="/login?mode=signup" size="lg">
              Create a save file
            </PixelButton>
            <PixelButton href="/shop" size="lg" variant="secondary">
              Visit the shop
            </PixelButton>
          </div>
        </div>
      </section>
    </div>
  )
}

/** Newest products when the shop has stock; otherwise a plain teaser for shop + repairs. */
async function FeaturedProducts() {
  const products = await getFeaturedProducts(4)
  if (products.length > 0) {
    return (
      <section aria-labelledby="products-title" className="reveal">
        <SectionHeader
          id="products-title"
          eyebrow="Shop"
          title="Fresh in the shop"
          link={{ href: '/shop', label: 'All products' }}
        />
        <ul className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {products.map((p) => (
            <li key={p.id}>
              <ProductCard product={p} />
            </li>
          ))}
        </ul>
      </section>
    )
  }
  return (
    <section aria-labelledby="products-title" className="reveal">
      <SectionHeader id="products-title" eyebrow="Shop & service" title="Play it, fix it" />
      <div className="grid gap-5 md:grid-cols-2">
        {(
          [
            {
              href: '/shop',
              icon: 'bag',
              title: 'Tested games & hardware',
              text: 'Game Boy games, consoles and accessories — checked before they ship.',
              cta: 'Browse products',
            },
            {
              href: '/repairs',
              icon: 'wrench',
              title: 'Handheld repairs',
              text: 'Pick your device and the problem, see a price indication and send a request.',
              cta: 'Request a repair',
            },
          ] as const
        ).map((x) => (
          <Link key={x.href} href={x.href} className="group flex card-hover gap-5 card p-7">
            <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-linear-135 from-[#7c3aed] to-[#2563eb] text-white shadow-[0_10px_30px_-10px_rgb(124_58_237/0.9)]">
              <Icon name={x.icon} className="size-6" />
            </span>
            <span>
              <span className="block font-heading text-xl">{x.title}</span>
              <span className="mt-1.5 block text-fg-muted">{x.text}</span>
              <span className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-gbc-text">
                {x.cta}
                <Icon
                  name="arrowRight"
                  className="size-4 transition-transform duration-300 group-hover:translate-x-1"
                />
              </span>
            </span>
          </Link>
        ))}
      </div>
    </section>
  )
}
