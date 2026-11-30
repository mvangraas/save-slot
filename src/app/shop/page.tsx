import { connection } from 'next/server'
import type { Metadata } from 'next'
import Link from 'next/link'
import { Suspense } from 'react'
import { AutoSubmitSelect } from '@/components/forms/AutoSubmit'
import { inputCls } from '@/components/forms/fieldStyles'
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
import {
  PRODUCT_CONDITIONS,
  PRODUCT_SORTS,
  productConditionLabel,
  productSortLabel,
} from '@/lib/shop/types'

export const metadata: Metadata = {
  title: 'Shop',
  description:
    'Apple, gaming en spelcomputers: iPhone, AirPods, PlayStation, Xbox, Nintendo Switch, controllers en retro.',
}

const PAGE_SIZE = 24

export default function ShopPage({ searchParams }: PageProps<'/shop'>) {
  return (
    <Suspense fallback={<PageSkeleton label="Producten laden" cards={8} />}>
      <ShopBody searchParams={searchParams} />
    </Suspense>
  )
}

async function ShopBody({ searchParams }: { searchParams: PageProps<'/shop'>['searchParams'] }) {
  await connection() // live stock and prices: never prerender at build time
  const raw = await searchParams
  const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v)
  const parsed = productQuerySchema.parse({
    q: one(raw.q),
    category: one(raw.category),
    brand: one(raw.brand),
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
  const category = categories.find((c) => c.slug === q.category)
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE))
  const filtered = Boolean(
    q.q || q.brand || q.condition || q.inStock || min !== undefined || max !== undefined,
  )
  const href = (over: Record<string, string | number | undefined>) => {
    const p = new URLSearchParams()
    const v: Record<string, string | number | undefined> = {
      q: q.q,
      category: q.category,
      brand: q.brand,
      condition: q.condition,
      min: min === undefined ? undefined : min / 100,
      max: max === undefined ? undefined : max / 100,
      inStock: q.inStock ? '1' : undefined,
      sort: q.sort === 'popular' ? undefined : q.sort,
      ...over,
    }
    for (const [k, val] of Object.entries(v))
      if (val !== undefined && val !== '') p.set(k, String(val))
    const s = p.toString()
    return s ? `/shop?${s}` : '/shop'
  }
  const checkout = checkoutAvailability()
  const title = category?.name ?? (q.q ? `Zoekresultaten voor “${q.q}”` : 'Alle producten')

  const filters = (prefix: string) => (
    <form role="search" aria-label="Producten filteren" action="/shop" className="space-y-5">
      {q.category ? <input type="hidden" name="category" value={q.category} /> : null}
      <input type="hidden" name="sort" value={q.sort} />
      <label className="flex flex-col gap-1.5">
        <span className="text-sm font-medium">Zoeken</span>
        <input
          name="q"
          type="search"
          defaultValue={q.q ?? ''}
          placeholder="Bijv. controller"
          className={inputCls}
        />
      </label>
      <label className="flex flex-col gap-1.5">
        <span className="text-sm font-medium">Merk</span>
        <select name="brand" defaultValue={q.brand ?? ''} className={inputCls}>
          <option value="">Alle merken</option>
          {brands.map((b) => (
            <option key={b} value={b}>
              {b}
            </option>
          ))}
        </select>
      </label>
      <fieldset className="space-y-1.5">
        <legend className="mb-1.5 text-sm font-medium">Prijs (€)</legend>
        <div className="flex items-center gap-2">
          <label className="sr-only" htmlFor={`${prefix}-price-min`}>
            Minimumprijs in euro
          </label>
          <input
            id={`${prefix}-price-min`}
            name="min"
            type="number"
            inputMode="numeric"
            min={0}
            placeholder="Min"
            defaultValue={min === undefined ? '' : min / 100}
            className={inputCls}
          />
          <span aria-hidden className="text-fg-muted">
            –
          </span>
          <label className="sr-only" htmlFor={`${prefix}-price-max`}>
            Maximumprijs in euro
          </label>
          <input
            id={`${prefix}-price-max`}
            name="max"
            type="number"
            inputMode="numeric"
            min={0}
            placeholder="Max"
            defaultValue={max === undefined ? '' : max / 100}
            className={inputCls}
          />
        </div>
      </fieldset>
      <label className="flex flex-col gap-1.5">
        <span className="text-sm font-medium">Staat</span>
        <select name="condition" defaultValue={q.condition ?? ''} className={inputCls}>
          <option value="">Alle</option>
          {PRODUCT_CONDITIONS.map((c) => (
            <option key={c} value={c}>
              {productConditionLabel[c]}
            </option>
          ))}
        </select>
      </label>
      <label className="flex min-h-11 items-center gap-2 text-sm">
        <input
          type="checkbox"
          name="inStock"
          value="1"
          defaultChecked={q.inStock}
          className="size-5"
        />
        Alleen op voorraad
      </label>
      <div className="flex flex-wrap gap-2">
        <PixelButton type="submit">Filters toepassen</PixelButton>
        {filtered ? (
          <PixelButton
            href={href({
              q: undefined,
              brand: undefined,
              condition: undefined,
              min: undefined,
              max: undefined,
              inStock: undefined,
              page: undefined,
            })}
            variant="ghost"
          >
            Wissen
          </PixelButton>
        ) : null}
      </div>
    </form>
  )

  return (
    <div className="space-y-8">
      <header className="space-y-3">
        <p className="text-gradient eyebrow">Shop</p>
        <h1 className="font-heading text-3xl leading-tight sm:text-5xl">{title}</h1>
        <p className="max-w-2xl text-fg-muted">
          Apple, gaming, spelcomputers en retro. Elk product staat beschreven met zijn echte staat.
        </p>
        <ShopNotice />
      </header>

      <nav aria-label="Categorieën" className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
        <ul className="flex gap-2">
          {[{ slug: '', name: 'Alles' }, ...categories].map((c) => {
            const active = (q.category ?? '') === c.slug
            return (
              <li key={c.slug || 'all'}>
                <Link
                  href={href({ category: c.slug || undefined, page: undefined })}
                  aria-current={active ? 'page' : undefined}
                  className={cn(
                    'inline-flex min-h-10 items-center rounded-full border px-4 text-sm font-medium whitespace-nowrap transition-colors',
                    active
                      ? 'border-primary bg-primary text-white shadow-[0_8px_24px_-10px_rgb(120_0_255/0.9)]'
                      : 'border-glass-border bg-surface/70 text-fg-muted hover:border-fg/25 hover:text-fg',
                  )}
                >
                  {c.name}
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>

      {demo ? (
        <p className="flex items-start gap-3 rounded-2xl border border-primary/40 bg-primary/10 p-4 text-sm">
          <Icon name="info" className="mt-0.5 text-primary-soft" />
          <span>
            <strong>Voorbeeldproducten.</strong> De winkel wordt gevuld; deze producten zijn
            voorbeelden en nog niet te koop.
          </span>
        </p>
      ) : !checkout.open ? (
        <p className="flex items-start gap-3 rounded-2xl border border-glass-border bg-surface p-4 text-sm">
          <Icon name="info" className="mt-0.5 text-primary-soft" />
          De webshop wordt ingericht: je kunt al rondkijken en je winkelwagen vullen, bestellen kan
          binnenkort.
        </p>
      ) : null}

      <div className="grid gap-8 lg:grid-cols-[17rem_1fr]">
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <details className="group card lg:hidden">
            <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between px-5 font-medium">
              <span className="flex items-center gap-2">
                <Icon name="filter" className="size-4" /> Filters
              </span>
              <Icon
                name="chevronDown"
                className="size-4 transition-transform group-open:rotate-180"
              />
            </summary>
            <div className="px-5 pb-5">{filters('m')}</div>
          </details>
          <div className="hidden card p-5 lg:block">{filters('d')}</div>
        </aside>

        <section aria-label="Producten" className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-fg-muted" aria-live="polite">
              {total} {total === 1 ? 'product' : 'producten'}
            </p>
            <form action="/shop" className="flex items-center gap-2">
              {Object.entries({
                q: q.q,
                category: q.category,
                brand: q.brand,
                condition: q.condition,
                min: min === undefined ? undefined : String(min / 100),
                max: max === undefined ? undefined : String(max / 100),
                inStock: q.inStock ? '1' : undefined,
              }).map(([k, v]) => (v ? <input key={k} type="hidden" name={k} value={v} /> : null))}
              <label htmlFor="sort" className="text-sm text-fg-muted">
                Sorteren
              </label>
              <AutoSubmitSelect
                id="sort"
                name="sort"
                defaultValue={q.sort}
                className={cn(inputCls, 'w-auto')}
              >
                {PRODUCT_SORTS.map((s) => (
                  <option key={s} value={s}>
                    {productSortLabel[s]}
                  </option>
                ))}
              </AutoSubmitSelect>
              <noscript>
                <button type="submit" className="text-sm underline">
                  Toepassen
                </button>
              </noscript>
            </form>
          </div>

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
            <nav aria-label="Pagina’s" className="flex items-center justify-center gap-3">
              {q.page > 1 ? (
                <PixelButton href={href({ page: q.page - 1 })} variant="secondary" size="sm">
                  ← Vorige
                </PixelButton>
              ) : null}
              <span className="text-sm">
                Pagina {q.page} van {pages}
              </span>
              {q.page < pages ? (
                <PixelButton href={href({ page: q.page + 1 })} variant="secondary" size="sm">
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
