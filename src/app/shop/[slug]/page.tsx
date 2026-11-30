import { connection } from 'next/server'
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Suspense } from 'react'
import { AddToCart } from '@/components/shop/AddToCart'
import { ProductGallery } from '@/components/shop/ProductGallery'
import { PriceTag, StockBadge } from '@/components/shop/ProductVisual'
import { ShopNotice } from '@/components/shop/ShopNotice'
import { PageSkeleton } from '@/components/ui/Skeleton'
import { Icon, type IconName } from '@/components/ui/Icon'
import { getProductMeta, shopProduct } from '@/lib/shop'
import { productConditionLabel } from '@/lib/shop/types'

export async function generateMetadata({ params }: PageProps<'/shop/[slug]'>): Promise<Metadata> {
  const { slug } = await params
  const p = await getProductMeta(slug)
  if (!p) return { title: 'Product niet gevonden' }
  return {
    title: p.name,
    description: (p.description || `${p.name}, ${productConditionLabel[p.condition]}.`).slice(
      0,
      160,
    ),
    openGraph: p.image ? { images: [{ url: p.image }] } : undefined,
  }
}

export default function ProductPage({ params }: PageProps<'/shop/[slug]'>) {
  return (
    <Suspense fallback={<PageSkeleton label="Product laden" cards={2} />}>
      <ProductBody params={params} />
    </Suspense>
  )
}

const perks: { icon: IconName; text: string }[] = [
  { icon: 'shield', text: 'Veilig betalen via Mollie' },
  { icon: 'truck', text: 'Verzending naar Nederland en België' },
  { icon: 'wrench', text: 'Reparatieservice in eigen huis' },
]

async function ProductBody({ params }: { params: PageProps<'/shop/[slug]'>['params'] }) {
  await connection() // live stock and prices: never prerender at build time
  const { slug } = await params
  const p = await shopProduct(slug)
  if (!p) notFound()

  return (
    <article className="space-y-10">
      <nav aria-label="Kruimelpad" className="text-sm text-fg-muted">
        <ol className="flex flex-wrap items-center gap-1.5">
          <li>
            <Link href="/shop" className="hover:text-fg">
              Shop
            </Link>
          </li>
          {p.categoryName && p.categorySlug ? (
            <li className="flex items-center gap-1.5">
              <span aria-hidden>/</span>
              <Link href={`/shop?category=${p.categorySlug}`} className="hover:text-fg">
                {p.categoryName}
              </Link>
            </li>
          ) : null}
          <li className="flex items-center gap-1.5 text-fg">
            <span aria-hidden>/</span>
            <span aria-current="page">{p.name}</span>
          </li>
        </ol>
      </nav>

      <div className="grid gap-10 lg:grid-cols-2">
        <ProductGallery product={p} />

        <div className="space-y-6">
          <header className="space-y-3">
            <p className="text-sm text-fg-muted">
              {[p.brand, productConditionLabel[p.condition]].filter(Boolean).join(' · ')}
            </p>
            <h1 className="font-heading text-3xl leading-tight sm:text-4xl">{p.name}</h1>
            <PriceTag priceCents={p.priceCents} compareAtCents={p.compareAtCents} size="lg" />
            <StockBadge stock={p.stock} demo={p.demo} />
            <ShopNotice />
          </header>

          <AddToCart productId={p.id} stock={p.stock} demo={p.demo} />

          <ul className="grid gap-2 sm:grid-cols-3">
            {perks.map((x) => (
              <li
                key={x.text}
                className="flex items-center gap-2.5 rounded-2xl border border-glass-border bg-surface/60 p-3 text-sm text-fg-muted"
              >
                <Icon name={x.icon} className="size-5 text-primary-soft" />
                {x.text}
              </li>
            ))}
          </ul>

          {p.description ? (
            <section aria-labelledby="desc-title" className="space-y-2">
              <h2 id="desc-title" className="font-heading text-lg">
                Omschrijving
              </h2>
              <div className="space-y-3 whitespace-pre-line text-fg-muted">{p.description}</div>
            </section>
          ) : null}

          {p.specs.length > 0 ? (
            <section aria-labelledby="spec-title" className="space-y-2">
              <h2 id="spec-title" className="font-heading text-lg">
                Specificaties
              </h2>
              <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 card p-5 text-sm">
                {p.specs.map((s) => (
                  <div key={s.label} className="contents">
                    <dt className="text-fg-muted">{s.label}</dt>
                    <dd>{s.value}</dd>
                  </div>
                ))}
              </dl>
            </section>
          ) : null}

          <p className="text-sm text-fg-muted">
            Vragen over dit product?{' '}
            <Link href="/contact" className="text-primary-soft underline">
              Neem contact op
            </Link>
            . Lees ook ons{' '}
            <Link href="/legal/shipping-returns" className="text-primary-soft underline">
              verzend- en retourbeleid
            </Link>
            .
          </p>
        </div>
      </div>
    </article>
  )
}
