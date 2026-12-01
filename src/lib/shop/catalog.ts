import type { Product, ProductQuery } from './types'

/** A query value that may be one string or several. */
export const asList = (v: string | string[] | undefined) =>
  (Array.isArray(v) ? v : v ? [v] : []).filter(Boolean)

const norm = (v: string) => v.normalize('NFKD').replace(/[̀-ͯ]/g, '').toLowerCase()

/** Filters and sorts an in-memory product list (memory store and demo catalogue). */
export function filterProducts(list: Product[], q: ProductQuery) {
  const words = q.q ? norm(q.q).split(/\s+/).filter(Boolean) : []
  const cats = asList(q.category)
  const brands = asList(q.brand).map(norm)
  const filtered = list
    .filter((p) => cats.length === 0 || cats.includes(p.categorySlug ?? ''))
    .filter((p) => brands.length === 0 || brands.includes(norm(p.brand ?? '')))
    .filter((p) => !q.condition || p.condition === q.condition)
    .filter((p) => !q.inStock || p.stock > 0)
    .filter((p) => q.minPriceCents === undefined || p.priceCents >= q.minPriceCents)
    .filter((p) => q.maxPriceCents === undefined || p.priceCents <= q.maxPriceCents)
    .filter((p) =>
      words.every((w) => norm(`${p.name} ${p.brand ?? ''} ${p.description}`).includes(w)),
    )
  const by: Record<ProductQuery['sort'], (a: Product, b: Product) => number> = {
    popular: (a, b) =>
      Number(b.featured) - Number(a.featured) ||
      b.soldCount - a.soldCount ||
      b.createdAt.localeCompare(a.createdAt),
    newest: (a, b) => b.createdAt.localeCompare(a.createdAt),
    price_asc: (a, b) => a.priceCents - b.priceCents,
    price_desc: (a, b) => b.priceCents - a.priceCents,
    name: (a, b) => a.name.localeCompare(b.name, 'nl'),
  }
  const sorted = [...filtered].sort(by[q.sort])
  const start = (q.page - 1) * q.pageSize
  return { items: sorted.slice(start, start + q.pageSize), total: sorted.length }
}

export function brandsOf(list: Product[]) {
  return [...new Set(list.map((p) => p.brand).filter((b): b is string => !!b))].sort((a, b) =>
    a.localeCompare(b, 'nl'),
  )
}

/** What kind of placeholder illustration fits a product without photos. */
export type VisualKind =
  | 'phone'
  | 'earbuds'
  | 'tablet'
  | 'laptop'
  | 'console'
  | 'handheld'
  | 'controller'
  | 'retro'
  | 'box'

export function visualKindFor(p: Pick<Product, 'name' | 'categorySlug'>): VisualKind {
  const n = p.name.toLowerCase()
  if (/airpods|oordop|earbud|buds|headset|koptelefoon/.test(n)) return 'earbuds'
  if (/ipad|tablet|galaxy tab/.test(n)) return 'tablet'
  if (/macbook|laptop|notebook/.test(n)) return 'laptop'
  if (/controller|dualsense|joy-con|gamepad/.test(n)) return 'controller'
  if (/game boy|cartridge|gbc/.test(n)) return 'retro'
  if (/switch|steam deck|handheld/.test(n)) return 'handheld'
  if (/playstation|ps5|xbox|console/.test(n)) return 'console'
  if (/iphone|galaxy|pixel|smartphone|telefoon/.test(n)) return 'phone'
  if (p.categorySlug === 'apple') return 'phone'
  if (p.categorySlug === 'consoles') return 'console'
  if (p.categorySlug === 'gaming') return 'controller'
  if (p.categorySlug === 'retro') return 'retro'
  return 'box'
}
