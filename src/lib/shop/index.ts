import 'server-only'
import { cacheLife, cacheTag } from 'next/cache'
import { notFound, redirect } from 'next/navigation'
import { readShopConfig } from '@/config/shop'
import { getSessionUser } from '@/lib/backend'
import type { SessionUser } from '@/lib/backend/types'
import { createSupabaseAdminClient } from '@/lib/supabase/admin'
import { createSupabasePublicClient } from '@/lib/supabase/public'
import { memoryShopStore } from './memory-store'
import { createSupabaseShopStore } from './supabase-store'
import { brandsOf, filterProducts } from './catalog'
import { DEMO_CATEGORIES, DEMO_PRODUCTS } from './demo'
import type { Category, Product, ProductQuery, ShopStore } from './types'

/** Supabase in production; the in-process store only for local development and e2e. */
export function getShopStore(): ShopStore {
  const read = createSupabasePublicClient()
  if (read) return createSupabaseShopStore(read, createSupabaseAdminClient())
  if (process.env.SAVESLOT_MEMORY_BACKEND === '1' && process.env.VERCEL_ENV !== 'production') {
    return memoryShopStore
  }
  throw new Error('The shop needs Supabase to be configured.')
}

export function isAdminEmail(email: string | null | undefined): boolean {
  if (!email) return false
  return readShopConfig().adminEmails.includes(email.toLowerCase())
}

/**
 * Server-side gate for every admin page and action. Signed-out visitors go to the login page;
 * signed-in non-admins get a plain 404 so the admin area isn't advertised.
 */
export async function requireAdmin(next = '/admin'): Promise<SessionUser> {
  const user = await getSessionUser()
  if (!user) redirect(`/login?next=${encodeURIComponent(next)}`)
  if (!isAdminEmail(user.email)) notFound()
  return user
}

/** Cached product facts for metadata only (stock and price on the page itself are live). */
export async function getProductMeta(slug: string) {
  'use cache'
  cacheLife('minutes')
  cacheTag('shop')
  const p = await shopProduct(slug).catch(() => null)
  return p
    ? {
        name: p.name,
        description: p.description,
        condition: p.condition,
        image: p.images[0]?.url ?? null,
      }
    : null
}

/** True once the owner has at least one visible product (then demo products disappear). */
export async function hasRealProducts(): Promise<boolean> {
  'use cache'
  cacheLife('minutes')
  cacheTag('shop')
  try {
    const { total } = await getShopStore().listProducts({ sort: 'newest', page: 1, pageSize: 1 })
    return total > 0
  } catch {
    return false
  }
}

/** Catalogue page: real products, or clearly-labelled examples while the shop is empty. */
export async function shopListing(q: ProductQuery) {
  if (await hasRealProducts()) {
    return { ...(await getShopStore().listProducts(q)), demo: false }
  }
  return { ...filterProducts(DEMO_PRODUCTS, q), demo: true }
}

export async function shopProduct(slug: string): Promise<Product | null> {
  const real = await getShopStore().getProduct(slug)
  if (real) return real
  if (await hasRealProducts()) return null
  return DEMO_PRODUCTS.find((p) => p.slug === slug) ?? null
}

export async function shopCategories(): Promise<Category[]> {
  const cats = await getShopStore()
    .listCategories()
    .catch(() => [])
  return cats.length > 0 ? cats : DEMO_CATEGORIES
}

export async function shopBrands(): Promise<string[]> {
  if (await hasRealProducts()) return getShopStore().listBrands()
  return brandsOf(DEMO_PRODUCTS)
}

/** Top products for the homepage: featured/best sellers, or the examples. */
export async function getFeaturedProducts(limit = 5) {
  'use cache'
  cacheLife('minutes')
  cacheTag('shop')
  try {
    if (await hasRealProducts()) {
      const { items } = await getShopStore().listProducts({
        sort: 'popular',
        page: 1,
        pageSize: limit,
      })
      return items
    }
  } catch {
    return []
  }
  return filterProducts(
    DEMO_PRODUCTS.filter((p) => p.featured),
    { sort: 'popular', page: 1, pageSize: limit },
  ).items
}
