import { connection } from 'next/server'
import type { Metadata } from 'next'
import Link from 'next/link'
import { Suspense } from 'react'
import { AutoSubmitSelect } from '@/components/forms/AutoSubmit'
import { inputCls } from '@/components/forms/fieldStyles'
import { MASCOT, Mascot } from '@/components/brand/Mascot'
import { EmptyState } from '@/components/retro/EmptyState'
import { PixelButton } from '@/components/retro/PixelButton'
import { ProductCard } from '@/components/shop/ProductCard'
import { ShopNotice } from '@/components/shop/ShopNotice'
import { Icon } from '@/components/ui/Icon'
import { PageSkeleton } from '@/components/ui/Skeleton'
import { cn } from '@/lib/cn'
import { shopBrands, shopCategories, shopListing } from '@/lib/shop'
import { checkoutAvailability } from '@/lib/shop/availability'
import { productQuerySchema } from '@/lib/shop/schemas'
import { PRODUCT_SORTS, productSortLabel } from '@/lib/shop/types'

export const metadata: Metadata = {
  title: 'Shop',
  description:
    'Apple, gaming en spelcomputers: iPhone, AirPods, PlayStation, Xbox, Nintendo Switch, controllers, accessoires en refurbished.',
}

const PAGE_SIZE = 24

export default function ShopPage({ searchParams }: PageProps<'/shop'>) {
  return (
    <Suspense fallback={<PageSkeleton label="Producten laden" cards={6} />}>
      <ShopBody searchParams={searchParams} />
    </Suspense>
  )
}

const checkboxCls =
  'size-5 shrink-0 rounded border-line accent-[var(--color-primary)] focus-visible:outline-2'

async function ShopBody({ searchParams }: { searchParams: PageProps<'/shop'>['searchParams'] }) {
  await connection() // live stock and prices: never prerender at build time
  const raw = await searchParams
  const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v)
  const parsed = productQuerySchema.parse({
    q: one(raw.q),
    category: raw.category,
    brand: raw.brand,
    condition: one(raw.condition),
    min: one(raw.min),
    max: one(raw.max),
    inStock: one(raw.inStock),
    sort: one(raw.sort),
    page: one(raw.page),
  })
  const { min, max, ...rest } = parsed
  const q = { ...rest, minPriceCents: min, maxPriceCents: max }
  const [categories, brands, { items, total, demo }] = await Promise.all([
    shopCategories(),
    shopBrands(),
    shopListing({ ...q, pageSize: PAGE_SIZE }),
  ])
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE))
  const filtered = Boolean(
    q.q ||
    q.category.length ||
    q.brand.length ||
    q.condition ||
    q.inStock ||
    min !== undefined ||
    max !== undefined,
  )
  const params = (page?: number) => {
    const p = new URLSearchParams()
    if (q.q) p.set('q', q.q)
    for (const c of q.category) p.append('category', c)
    for (const b of q.brand) p.append('brand', b)
    if (q.condition) p.set('condition', q.condition)
    if (min !== undefined) p.set('min', String(min / 100))
    if (max !== undefined) p.set('max', String(max / 100))
    if (q.inStock) p.set('inStock', '1')
    if (q.sort !== 'popular') p.set('sort', q.sort)
    if (page && page > 1) p.set('page', String(page))
    const s = p.toString()
    return s ? `/shop?${s}` : '/shop'
  }
  const single = q.category.length === 1 ? categories.find((c) => c.slug === q.category[0]) : null
  const title = single?.name ?? (q.q ? `Zoeken: “${q.q}”` : 'Shop')
  const checkout = checkoutAvailability()

  /** The filter form; rendered twice (phone drawer, desktop sidebar), so ids get a prefix. */
  const filters = (prefix: string) => (
    <form action="/shop" aria-label="Producten filteren" className="space-y-4">
      {q.q ? <input type="hidden" name="q" value={q.q} /> : null}
      <input type="hidden" name="sort" value={q.sort} />
      <fieldset className="card p-5">
        <legend className="sr-only">Categorie</legend>
        <p aria-hidden className="mb-3 font-heading text-lg">
          Categorie
        </p>
        <ul className="space-y-1">
          {categories.map((c) => (
            <li key={c.id}>
              <label className="flex min-h-10 cursor-pointer items-center gap-3">
                <input
                  type="checkbox"
                  name="category"
                  value={c.slug}
                  defaultChecked={q.category.includes(c.slug)}
                  className={checkboxCls}
                />
                {c.name}
              </label>
            </li>
          ))}
          <li>
            <label className="flex min-h-10 cursor-pointer items-center gap-3">
              <input
                type="checkbox"
                name="condition"
                value="refurbished"
                defaultChecked={q.condition === 'refurbished'}
                className={checkboxCls}
              />
              Refurbished
            </label>
          </li>
        </ul>
      </fieldset>
      {brands.length > 0 ? (
        <fieldset className="card p-5">
          <legend className="sr-only">Merk</legend>
          <p aria-hidden className="mb-3 font-heading text-lg">
            Merk
          </p>
          <ul className="space-y-1">
            {brands.map((b) => (
              <li key={b}>
                <label className="flex min-h-10 cursor-pointer items-center gap-3">
                  <input
                    type="checkbox"
                    name="brand"
                    value={b}
                    defaultChecked={q.brand.includes(b)}
                    className={checkboxCls}
                  />
                  {b}
                </label>
              </li>
            ))}
          </ul>
        </fieldset>
      ) : null}
      <fieldset className="space-y-3 card p-5">
        <legend className="sr-only">Prijs en voorraad</legend>
        <p aria-hidden className="font-heading text-lg">
          Prijs
        </p>
        <div className="flex items-center gap-2">
          <label className="sr-only" htmlFor={`${prefix}-min`}>
            Minimumprijs in euro
          </label>
          <input
            id={`${prefix}-min`}
            name="min"
            type="number"
            inputMode="numeric"
            min={0}
            placeholder="Min €"
            defaultValue={min === undefined ? '' : min / 100}
            className={inputCls}
          />
          <span aria-hidden className="text-fg-muted">
            –
          </span>
          <label className="sr-only" htmlFor={`${prefix}-max`}>
            Maximumprijs in euro
          </label>
          <input
            id={`${prefix}-max`}
            name="max"
            type="number"
            inputMode="numeric"
            min={0}
            placeholder="Max €"
            defaultValue={max === undefined ? '' : max / 100}
            className={inputCls}
          />
        </div>
        <label className="flex min-h-10 cursor-pointer items-center gap-3 text-sm">
          <input
            type="checkbox"
            name="inStock"
            value="1"
            defaultChecked={q.inStock}
            className={checkboxCls}
          />
          Alleen op voorraad
        </label>
      </fieldset>
      <div className="flex flex-wrap gap-2">
        <PixelButton type="submit">Filters toepassen</PixelButton>
        {filtered ? (
          <PixelButton href={q.q ? `/shop?q=${encodeURIComponent(q.q)}` : '/shop'} variant="ghost">
            Wissen
          </PixelButton>
        ) : null}
      </div>
    </form>
  )

  return (
    <div className="space-y-8">
      <header className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div className="space-y-2">
          <nav aria-label="Kruimelpad" className="text-sm text-fg-muted">
            <Link href="/" className="hover:text-fg">
              Home
            </Link>{' '}
            / <span className="text-fg">Shop</span>
          </nav>
          <h1 className="font-heading text-4xl leading-tight sm:text-5xl">{title}</h1>
          <ShopNotice />
        </div>
        <div className="flex flex-col gap-3 sm:flex-row">
          <form role="search" action="/shop" className="relative sm:w-72">
            {q.category.map((c) => (
              <input key={c} type="hidden" name="category" value={c} />
            ))}
            <label htmlFor="shop-q" className="sr-only">
              Zoek een product
            </label>
            <Icon
              name="search"
              className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-fg-muted"
            />
            <input
              id="shop-q"
              name="q"
              type="search"
              defaultValue={q.q ?? ''}
              placeholder="Zoek een product"
              className={cn(inputCls, 'pl-10')}
            />
          </form>
          <form action="/shop" className="flex items-center">
            {q.q ? <input type="hidden" name="q" value={q.q} /> : null}
            {q.category.map((c) => (
              <input key={c} type="hidden" name="category" value={c} />
            ))}
            {q.brand.map((b) => (
              <input key={b} type="hidden" name="brand" value={b} />
            ))}
            {q.condition ? <input type="hidden" name="condition" value={q.condition} /> : null}
            {q.inStock ? <input type="hidden" name="inStock" value="1" /> : null}
            {min !== undefined ? <input type="hidden" name="min" value={min / 100} /> : null}
            {max !== undefined ? <input type="hidden" name="max" value={max / 100} /> : null}
            <label htmlFor="sort" className="sr-only">
              Sorteren
            </label>
            <span className="relative block w-full sm:w-60">
              <span
                aria-hidden
                className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-sm text-fg-muted"
              >
                Sorteer:
              </span>
              <AutoSubmitSelect
                id="sort"
                name="sort"
                defaultValue={q.sort}
                className={cn(inputCls, 'pl-[4.75rem] font-semibold')}
              >
                {PRODUCT_SORTS.map((s) => (
                  <option key={s} value={s}>
                    {productSortLabel[s]}
                  </option>
                ))}
              </AutoSubmitSelect>
            </span>
            <noscript>
              <button type="submit" className="ml-2 text-sm underline">
                Toepassen
              </button>
            </noscript>
          </form>
        </div>
      </header>

      {demo ? (
        <p className="flex items-start gap-3 rounded-2xl border border-cta/40 bg-cta/10 p-4 text-sm">
          <Icon name="info" className="mt-0.5 text-cta" />
          <span>
            <strong>Voorbeeldproducten.</strong> De winkel wordt gevuld; deze producten zijn
            voorbeelden en nog niet te koop.
          </span>
        </p>
      ) : !checkout.open ? (
        <p className="flex items-start gap-3 rounded-2xl border border-line bg-surface p-4 text-sm">
          <Icon name="info" className="mt-0.5 text-primary" />
          De webshop wordt ingericht: je kunt al rondkijken en je winkelwagen vullen, bestellen kan
          binnenkort.
        </p>
      ) : null}

      <div className="grid gap-8 lg:grid-cols-[16rem_1fr]">
        <aside className="space-y-4">
          <details className="group card lg:hidden">
            <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between px-5 font-semibold">
              <span className="flex items-center gap-2">
                <Icon name="filter" className="size-4" /> Filters
              </span>
              <Icon
                name="chevronDown"
                className="size-4 transition-transform group-open:rotate-180"
              />
            </summary>
            <div className="px-3 pb-3">{filters('m')}</div>
          </details>
          <div className="hidden lg:block">{filters('d')}</div>
          <div
            className={cn('relative hidden overflow-hidden card p-5 lg:block', MASCOT && 'pr-24')}
          >
            <p className="font-heading text-lg">Twijfel je?</p>
            <p className="mt-1 text-sm text-fg-muted">Kom langs, we helpen je kiezen.</p>
            <Link
              href="/contact"
              className="mt-3 inline-flex min-h-10 items-center gap-1 text-sm font-semibold text-cta"
            >
              Stel een vraag
              <Icon name="arrowRight" className="size-4" />
            </Link>
            <Mascot className="absolute right-2 bottom-0 h-36" />
          </div>
        </aside>

        <section aria-label="Producten" className="space-y-4">
          <p className="text-sm text-fg-muted" aria-live="polite">
            {total} {total === 1 ? 'product' : 'producten'}
          </p>

          {items.length === 0 ? (
            <EmptyState
              title="GEEN RESULTATEN"
              description={
                <p>
                  Niets gevonden met deze filters. Probeer minder filters of een andere zoekterm.
                </p>
              }
              action={
                <PixelButton href="/shop" variant="screen">
                  Toon alle producten
                </PixelButton>
              }
            />
          ) : (
            <ul className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3">
              {items.map((p) => (
                <li key={p.id}>
                  <ProductCard product={p} />
                </li>
              ))}
            </ul>
          )}

          {pages > 1 ? (
            <nav aria-label="Pagina’s" className="flex items-center justify-center gap-3 pt-4">
              {q.page > 1 ? (
                <PixelButton href={params(q.page - 1)} variant="secondary" size="sm">
                  ← Vorige
                </PixelButton>
              ) : null}
              <span className="text-sm">
                Pagina {q.page} van {pages}
              </span>
              {q.page < pages ? (
                <PixelButton href={params(q.page + 1)} variant="secondary" size="sm">
                  Volgende →
                </PixelButton>
              ) : null}
            </nav>
          ) : null}
        </section>
      </div>
    </div>
  )
}
