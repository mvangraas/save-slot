import Link from 'next/link'
import { Suspense } from 'react'
import { CategoryForm } from '@/components/admin/CategoryForm'
import { LoadingState } from '@/components/retro/LoadingState'
import { PixelButton } from '@/components/retro/PixelButton'
import { formatPrice } from '@/lib/format'
import { getShopStore, requireAdmin } from '@/lib/shop'

export const metadata = { title: 'Producten' }

export default function AdminProducts() {
  return (
    <Suspense fallback={<LoadingState />}>
      <Body />
    </Suspense>
  )
}

async function Body() {
  await requireAdmin('/admin/products')
  const store = getShopStore()
  const [{ items }, categories] = await Promise.all([
    store.listProducts({ sort: 'name', page: 1, pageSize: 500 }, { includeInactive: true }),
    store.listCategories(),
  ])
  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-heading text-3xl leading-tight">Producten</h1>
        <PixelButton href="/admin/products/new">Nieuw product</PixelButton>
      </div>
      {items.length === 0 ? (
        <p className="text-fg-muted">Nog geen producten. Maak je eerste product aan.</p>
      ) : (
        <div className="overflow-x-auto" tabIndex={0} role="region" aria-label="Scrollbare tabel">
          <table className="w-full min-w-[40rem] text-left text-sm">
            <caption className="sr-only">Alle producten</caption>
            <thead className="text-sm font-medium">
              <tr className="border-b border-line">
                <th scope="col" className="py-2 pr-3">
                  Naam
                </th>
                <th scope="col" className="py-2 pr-3">
                  Categorie
                </th>
                <th scope="col" className="py-2 pr-3">
                  Prijs
                </th>
                <th scope="col" className="py-2 pr-3">
                  Voorraad
                </th>
                <th scope="col" className="py-2">
                  Zichtbaar
                </th>
              </tr>
            </thead>
            <tbody>
              {items.map((p) => (
                <tr key={p.id} className="border-b border-line/50">
                  <td className="py-2 pr-3">
                    <Link href={`/admin/products/${p.id}`} className="underline">
                      {p.name}
                    </Link>
                  </td>
                  <td className="py-2 pr-3">{p.categoryName ?? '—'}</td>
                  <td className="py-2 pr-3 font-mono">{formatPrice(p.priceCents)}</td>
                  <td className="py-2 pr-3">{p.stock}</td>
                  <td className="py-2">{p.active ? 'Ja' : 'No'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <section
        aria-labelledby="cat-title"
        className="space-y-3 rounded-2xl border border-glass-border bg-surface p-5"
      >
        <h2 id="cat-title" className="font-heading text-lg">
          Categorieën
        </h2>
        <p className="text-sm">
          {categories.length ? categories.map((c) => c.name).join(' · ') : 'Nog geen.'}
        </p>
        <CategoryForm />
      </section>
    </div>
  )
}
