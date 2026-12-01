import Link from 'next/link'
import { Suspense } from 'react'
import { MASCOT, Mascot } from '@/components/brand/Mascot'
import { PixelButton } from '@/components/retro/PixelButton'
import { ProductCard } from '@/components/shop/ProductCard'
import { ProductIcon } from '@/components/shop/ProductIcon'
import { PriceTag } from '@/components/shop/ProductVisual'
import { QuickAdd } from '@/components/shop/QuickAdd'
import { Icon, type IconName } from '@/components/ui/Icon'
import { Skeleton } from '@/components/ui/Skeleton'
import { visualKindFor } from '@/lib/shop/catalog'
import { getFeaturedProducts } from '@/lib/shop'
import { productBadgeLabel } from '@/lib/shop/types'

const categories: { href: string; icon: IconName; title: string; text: string; cta: string }[] = [
  {
    href: '/shop?category=apple',
    icon: 'phone',
    title: 'Apple',
    text: 'iPhone, AirPods, Mac en meer',
    cta: 'Shop Apple',
  },
  {
    href: '/shop?category=gaming',
    icon: 'gamepad',
    title: 'Gaming',
    text: 'Games, accessoires en meer',
    cta: 'Shop Gaming',
  },
  {
    href: '/shop?category=consoles',
    icon: 'monitor',
    title: 'Spelcomputers',
    text: 'PlayStation, Xbox, Nintendo',
    cta: 'Shop Consoles',
  },
  {
    href: '/repairs',
    icon: 'wrench',
    title: 'Reparaties',
    text: 'Snel, betrouwbaar en professioneel',
    cta: 'Bekijk reparaties',
  },
]

const perks: { icon: IconName; title: string; text: string }[] = [
  { icon: 'truck', title: 'Snelle levering', text: 'In heel Nederland' },
  { icon: 'shield', title: 'Veilig betalen', text: 'Met iDeal en meer' },
  { icon: 'headphones', title: 'Uitstekende service', text: 'Altijd voor je klaar' },
  { icon: 'wrench', title: 'Professionele reparaties', text: 'Snel en betrouwbaar' },
]

export default function HomePage() {
  return (
    <div className="space-y-16 sm:space-y-20">
      {/* ---------------------------------------------------------------- Hero */}
      <section
        aria-labelledby="hero-title"
        className="relative overflow-hidden card p-6 sm:border-0 sm:bg-transparent sm:p-0 sm:shadow-none"
      >
        <div className="grid items-center gap-10 lg:grid-cols-[1.1fr_1fr]">
          <div className="animate-pixel-in">
            <p className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3 py-1.5 text-sm text-fg">
              <span aria-hidden className="size-2 rounded-full bg-cta" />
              De nieuwste tech, games en meer
            </p>
            <h1
              id="hero-title"
              className="mt-6 font-heading text-[2.75rem] leading-[1.02] sm:text-6xl lg:text-7xl"
            >
              Upgrade je <span className="block text-primary">wereld.</span>
            </h1>
            <p className="mt-6 max-w-lg text-lg text-fg-muted">
              Ontdek de beste Apple producten, gaming gear, spelcomputers en professionele
              reparaties – alles op één plek.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
              <PixelButton href="/shop" size="lg">
                Shop nu
                <Icon name="arrowRight" className="size-4" />
              </PixelButton>
              <PixelButton href="/repairs" size="lg" variant="secondary">
                Bekijk onze reparaties
              </PixelButton>
            </div>
          </div>

          {MASCOT ? (
            <div className="relative mx-auto flex w-full max-w-md justify-center pt-12">
              <div
                aria-hidden
                className="absolute bottom-0 left-1/2 aspect-square w-[88%] -translate-x-1/2 rounded-full border-2 border-primary bg-[radial-gradient(circle_at_50%_55%,#164b56,#0c2a33_70%)]"
              />
              <Mascot
                priority
                alt="De Save Slot-mascotte steekt zijn duim op"
                className="relative h-80 sm:h-[26rem]"
              />
              <Link
                href="/contact"
                className="absolute top-6 right-0 max-w-[11rem] rounded-2xl rounded-bl-sm bg-cta px-4 py-2.5 text-sm leading-snug font-semibold text-on-cta shadow-[0_12px_30px_-12px_rgb(255_138_61/0.9)] transition-transform hover:-translate-y-0.5 sm:right-2"
              >
                Hoi! Kan ik je ergens mee helpen?
              </Link>
            </div>
          ) : null}
        </div>
      </section>

      {/* ---------------------------------------------------------- Categories */}
      <section aria-labelledby="cat-title" className="reveal">
        <h2 id="cat-title" className="sr-only">
          Categorieën
        </h2>
        <ul className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {categories.map((c) => (
            <li key={c.href}>
              <Link href={c.href} className="group flex h-full card-hover flex-col card p-5 sm:p-6">
                <span className="grid size-11 place-items-center rounded-xl bg-[#123f4a] text-primary">
                  <Icon name={c.icon} />
                </span>
                <span className="mt-5 font-heading text-lg sm:text-xl">{c.title}</span>
                <span className="mt-1 text-sm text-fg-muted">{c.text}</span>
                <span className="mt-auto hidden items-center gap-1 pt-4 text-sm font-semibold text-cta sm:inline-flex">
                  {c.cta}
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

      {/* -------------------------------------------------------- Top products */}
      <Suspense fallback={<ProductsSkeleton />}>
        <TopProducts />
      </Suspense>

      {/* ---------------------------------------------------------------- Perks */}
      <section aria-labelledby="why-title" className="hidden reveal sm:block">
        <h2 id="why-title" className="sr-only">
          Waarom Save Slot?
        </h2>
        <ul className="grid gap-6 card p-6 sm:grid-cols-2 lg:grid-cols-4">
          {perks.map((p) => (
            <li key={p.title} className="flex items-center gap-3">
              <Icon name={p.icon} className="size-7 shrink-0 text-primary" />
              <span>
                <span className="block text-sm font-semibold">{p.title}</span>
                <span className="text-xs text-fg-muted">{p.text}</span>
              </span>
            </li>
          ))}
        </ul>
      </section>

      {/* ------------------------------------------------------- Gaming banner */}
      <section
        aria-labelledby="gaming-title"
        className="relative reveal overflow-hidden rounded-3xl bg-primary text-on-primary"
      >
        <div className="flex flex-col gap-6 p-7 sm:flex-row sm:items-center sm:gap-8 sm:p-8 sm:pr-10">
          <Mascot className="absolute right-4 bottom-0 h-40 sm:static sm:h-36" />
          <div className="relative max-w-[60%] flex-1 sm:max-w-none">
            <h2 id="gaming-title" className="font-heading text-3xl sm:text-4xl">
              Ready to play?
            </h2>
            <p className="mt-2 max-w-md">
              Ontdek onze gaming collectie en beleef de ultieme game-ervaring.
            </p>
            <PixelButton href="/shop?category=gaming" variant="dark" className="mt-5 sm:hidden">
              Bekijk gaming
              <Icon name="arrowRight" className="size-4" />
            </PixelButton>
          </div>
          <PixelButton
            href="/shop?category=gaming"
            variant="dark"
            size="lg"
            className="hidden sm:inline-flex"
          >
            Bekijk gaming
            <Icon name="arrowRight" className="size-4" />
          </PixelButton>
        </div>
      </section>

      {/* ------------------------------------------------------- Retro extra */}
      <section aria-labelledby="retro-title" className="reveal">
        <div className="flex flex-col gap-5 card p-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 id="retro-title" className="font-heading text-xl">
              Het Game Boy-archief
            </h2>
            <p className="mt-1 text-sm text-fg-muted">
              Voor verzamelaars: zoek elke release op, houd je collectie bij en maak een wishlist.
            </p>
          </div>
          <PixelButton href="/games" variant="secondary">
            Naar het archief
            <Icon name="arrowRight" className="size-4" />
          </PixelButton>
        </div>
      </section>
    </div>
  )
}

async function TopProducts() {
  const products = await getFeaturedProducts(5)
  if (products.length === 0) return null
  return (
    <section aria-labelledby="top-title" className="reveal">
      <div className="mb-6 flex items-end justify-between gap-4">
        <h2 id="top-title" className="font-heading text-2xl sm:text-3xl">
          <span className="sm:hidden">Top producten</span>
          <span className="hidden sm:inline">Onze top producten</span>
        </h2>
        <Link
          href="/shop"
          className="inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-primary"
        >
          <span className="sm:hidden">Alles</span>
          <span className="hidden sm:inline">Bekijk alle producten</span>
          <Icon name="arrowRight" className="size-4" />
        </Link>
      </div>
      {/* phones: compact rows */}
      <ul className="space-y-3 sm:hidden">
        {products.map((p) => (
          <li key={p.id} className="relative flex items-center gap-4 card p-3">
            <span
              aria-hidden
              className="grid size-16 shrink-0 place-items-center rounded-xl bg-[#123f4a] text-primary"
            >
              <ProductIcon kind={visualKindFor(p)} className="size-6" />
            </span>
            <span className="min-w-0 flex-1">
              {p.badge ? (
                <span className="block text-xs font-semibold text-cta">
                  {productBadgeLabel[p.badge]}
                </span>
              ) : null}
              <Link
                href={`/shop/${p.slug}`}
                className="block leading-snug font-semibold after:absolute after:inset-0"
              >
                {p.name}
              </Link>
              <PriceTag priceCents={p.priceCents} compareAtCents={p.compareAtCents} />
            </span>
            <QuickAdd productId={p.id} stock={p.stock} demo={p.demo} name={p.name} variant="icon" />
          </li>
        ))}
      </ul>
      <ul className="hidden gap-4 sm:grid sm:grid-cols-3 lg:grid-cols-5">
        {products.map((p) => (
          <li key={p.id}>
            <ProductCard product={p} variant="compact" />
          </li>
        ))}
      </ul>
      {products.some((p) => p.demo) ? (
        <p className="mt-4 text-xs text-fg-muted">
          Voorbeeldproducten: de winkel wordt gevuld, deze artikelen zijn nog niet te koop.
        </p>
      ) : null}
    </section>
  )
}

function ProductsSkeleton() {
  return (
    <div role="status" className="space-y-6">
      <span className="sr-only">Producten laden…</span>
      <Skeleton className="h-9 w-64" />
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5">
        {Array.from({ length: 5 }, (_, i) => (
          <Skeleton key={i} className="aspect-[3/4]" />
        ))}
      </div>
    </div>
  )
}
