import Link from 'next/link'
import { Suspense } from 'react'
import { PixelButton } from '@/components/retro/PixelButton'
import { DeviceArt } from '@/components/shop/DeviceArt'
import { ProductCard } from '@/components/shop/ProductCard'
import { Icon, type IconName } from '@/components/ui/Icon'
import { SectionHeader } from '@/components/ui/SectionHeader'
import { Skeleton } from '@/components/ui/Skeleton'
import type { VisualKind } from '@/lib/shop/catalog'
import { getFeaturedProducts } from '@/lib/shop'

const categories: {
  href: string
  icon: IconName
  title: string
  text: string
  cta: string
  art: VisualKind
}[] = [
  {
    href: '/shop?category=apple',
    icon: 'phone',
    title: 'Apple',
    text: 'iPhone, AirPods, iPad en MacBook',
    cta: 'Shop Apple',
    art: 'phone',
  },
  {
    href: '/shop?category=gaming',
    icon: 'gamepad',
    title: 'Gaming',
    text: 'Controllers, games en accessoires',
    cta: 'Shop gaming',
    art: 'controller',
  },
  {
    href: '/shop?category=consoles',
    icon: 'monitor',
    title: 'Spelcomputers',
    text: 'PlayStation, Xbox en Nintendo',
    cta: 'Shop consoles',
    art: 'console',
  },
  {
    href: '/repairs',
    icon: 'wrench',
    title: 'Reparaties',
    text: 'Smartphones, tablets en consoles',
    cta: 'Bekijk reparaties',
    art: 'tablet',
  },
]

const perks: { icon: IconName; title: string; text: string }[] = [
  { icon: 'truck', title: 'Verzending', text: 'Naar Nederland en België' },
  { icon: 'shield', title: 'Veilig betalen', text: 'Met iDEAL en meer via Mollie' },
  { icon: 'headset', title: 'Persoonlijke service', text: 'Vragen? We helpen je graag' },
  { icon: 'wrench', title: 'Reparaties', text: 'Met prijsindicatie vooraf' },
]

export default function HomePage() {
  return (
    <div className="space-y-20 sm:space-y-28">
      {/* ---------------------------------------------------------------- Hero */}
      <section aria-labelledby="hero-title" className="relative">
        <div className="grid items-center gap-10 lg:grid-cols-[1fr_1.15fr]">
          <div className="relative z-10 animate-pixel-in">
            <p className="inline-flex items-center gap-2 rounded-lg border border-glass-border bg-surface/80 px-3 py-1.5 text-sm text-fg">
              <Icon name="zap" className="size-4 text-[#fbbf24]" />
              De nieuwste tech, games en meer
            </p>
            <h1
              id="hero-title"
              className="mt-6 font-heading text-[2.75rem] leading-[1.02] sm:text-6xl lg:text-7xl"
            >
              Upgrade je <span className="block text-[#8a1fff]">wereld.</span>
            </h1>
            <p className="mt-6 max-w-lg text-lg text-fg-muted">
              Ontdek de nieuwste technologie, gamingproducten en professionele reparaties. Alles op
              één plek.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-3">
              <PixelButton href="/shop" size="lg">
                Shop nu
                <Icon name="arrowRight" className="size-4" />
              </PixelButton>
              <PixelButton href="/repairs" size="lg" variant="secondary">
                Bekijk onze reparaties
              </PixelButton>
            </div>
          </div>

          <HeroArt />
        </div>
      </section>

      {/* ---------------------------------------------------------- Categories */}
      <section aria-labelledby="cat-title" className="reveal">
        <h2 id="cat-title" className="sr-only">
          Categorieën
        </h2>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((c) => (
            <li key={c.href}>
              <Link
                href={c.href}
                className="group relative flex h-full min-h-44 card-hover overflow-hidden card p-6"
              >
                <span className="relative z-10 flex flex-col">
                  <Icon name={c.icon} className="size-8 text-primary-soft" />
                  <span className="mt-4 font-heading text-xl">{c.title}</span>
                  <span className="mt-1 max-w-[10rem] text-sm text-fg-muted">{c.text}</span>
                  <span className="mt-auto inline-flex items-center gap-1 pt-4 text-sm font-medium text-primary-soft underline-offset-4 group-hover:underline">
                    {c.cta}
                    <Icon
                      name="arrowRight"
                      className="size-4 transition-transform duration-300 group-hover:translate-x-1"
                    />
                  </span>
                </span>
                <span
                  aria-hidden
                  className="absolute -right-6 -bottom-6 w-36 transition-transform duration-500 group-hover:scale-105 group-hover:-rotate-3"
                >
                  <DeviceArt kind={c.art} />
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

      {/* ---------------------------------------------------------------- Why us */}
      <section aria-labelledby="why-title" className="reveal">
        <h2 id="why-title" className="sr-only">
          Waarom bij Save Slot kopen?
        </h2>
        <ul className="grid gap-6 card p-6 sm:grid-cols-2 sm:p-8 lg:grid-cols-4 lg:divide-x lg:divide-line">
          {perks.map((p) => (
            <li key={p.title} className="flex items-center gap-4 lg:px-4 first:lg:pl-0">
              <Icon name={p.icon} className="size-9 shrink-0 text-primary-soft" strokeWidth={1.5} />
              <span>
                <span className="block font-semibold">{p.title}</span>
                <span className="text-sm text-fg-muted">{p.text}</span>
              </span>
            </li>
          ))}
        </ul>
      </section>

      {/* ------------------------------------------------------- Gaming banner */}
      <section
        aria-labelledby="gaming-title"
        className="border-gradient relative reveal overflow-hidden rounded-3xl bg-surface p-8 sm:p-12"
      >
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_120%_at_80%_50%,rgb(120_0_255/0.35),transparent_70%)]"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute right-56 -bottom-24 hidden w-80 opacity-60 lg:block"
        >
          <DeviceArt kind="controller" />
        </div>
        <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-6">
            <Icon
              name="gamepad"
              className="hidden size-16 text-primary-soft sm:block"
              strokeWidth={1.25}
            />
            <div>
              <h2 id="gaming-title" className="font-heading text-3xl sm:text-4xl">
                Ready to play?
              </h2>
              <p className="mt-2 max-w-md text-fg-muted">
                Ontdek onze gamingcollectie: controllers, games en accessoires voor elke console.
              </p>
            </div>
          </div>
          <PixelButton
            href="/shop?category=gaming"
            size="lg"
            className="relative self-start sm:self-auto"
          >
            Bekijk gaming
            <Icon name="arrowRight" className="size-4" />
          </PixelButton>
        </div>
      </section>

      {/* ------------------------------------------------------- Retro extra */}
      <section aria-labelledby="retro-title" className="reveal">
        <SectionHeader
          id="retro-title"
          eyebrow="Voor verzamelaars"
          title="Het Game Boy-archief"
          description="Zoek elke Game Boy- en Game Boy Color-release op, houd je collectie bij en maak een wishlist."
          link={{ href: '/games', label: 'Naar het archief' }}
        />
        <ul className="grid gap-4 sm:grid-cols-3">
          {(
            [
              ['/games', 'cartridge', 'Archief', 'Alle releases met regio’s en details'],
              ['/collection', 'library', 'Mijn collectie', 'Cartridges, dozen en handleidingen'],
              ['/wishlist', 'heart', 'Wishlist', 'Je grails met een maximumprijs'],
            ] as const
          ).map(([href, icon, title, text]) => (
            <li key={href}>
              <Link href={href} className="group flex card-hover items-center gap-4 card p-5">
                <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-[#a3e635]/10 text-gb-text">
                  <Icon name={icon} />
                </span>
                <span>
                  <span className="block font-semibold">{title}</span>
                  <span className="text-sm text-fg-muted">{text}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}

async function TopProducts() {
  const products = await getFeaturedProducts(5)
  if (products.length === 0) return null
  return (
    <section aria-labelledby="top-title" className="reveal">
      <SectionHeader
        id="top-title"
        title="Onze top producten"
        link={{ href: '/shop', label: 'Bekijk alle producten' }}
        className="mb-6"
      />
      <ul className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-5">
        {products.map((p) => (
          <li key={p.id}>
            <ProductCard product={p} />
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

/** Original composition of generic devices under a neon arch. No brands, no logos. */
function HeroArt() {
  return (
    <div aria-hidden className="relative mx-auto aspect-[5/4] w-full max-w-2xl">
      {/* neon arch */}
      <div className="absolute inset-x-[8%] top-[6%] bottom-[18%] rounded-t-full border-[3px] border-b-0 border-[#8a1fff] shadow-[0_0_40px_6px_rgb(120_0_255/0.55),inset_0_0_40px_4px_rgb(120_0_255/0.35)]" />
      <div className="absolute inset-x-[4%] top-[2%] bottom-[16%] rounded-t-full bg-[radial-gradient(closest-side,rgb(120_0_255/0.35),transparent)] blur-2xl" />
      {/* floor glow */}
      <div className="absolute inset-x-[5%] bottom-[12%] h-10 rounded-[100%] bg-[radial-gradient(closest-side,rgb(120_0_255/0.7),transparent)] blur-md" />
      <div className="absolute bottom-[14%] left-[30%] w-[30%] animate-float [--float-rotate:-2deg]">
        <DeviceArt kind="phone" />
      </div>
      <div className="absolute bottom-[14%] left-[50%] w-[30%] animate-float [animation-delay:-2s]">
        <DeviceArt kind="console" />
      </div>
      <div className="absolute bottom-[10%] left-[8%] w-[26%] animate-float [animation-delay:-4s]">
        <DeviceArt kind="earbuds" />
      </div>
      <div className="absolute bottom-[6%] left-[30%] w-[30%] animate-float [animation-delay:-1s]">
        <DeviceArt kind="controller" />
      </div>
      <div className="absolute right-[2%] bottom-[10%] w-[36%] animate-float [--float-rotate:3deg] [animation-delay:-3s]">
        <DeviceArt kind="handheld" />
      </div>
    </div>
  )
}
