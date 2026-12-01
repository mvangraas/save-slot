import type { Category, Product } from './types'

/**
 * Example products, shown only while the shop has no real products yet. They are clearly
 * labelled as examples, have no stock and can never be added to the cart or ordered.
 * Prices are indicative examples, not offers.
 */
export const DEMO_CATEGORIES: Category[] = [
  { id: 'demo-cat-apple', slug: 'apple', name: 'Apple', sort: 0 },
  { id: 'demo-cat-gaming', slug: 'gaming', name: 'Gaming', sort: 1 },
  { id: 'demo-cat-consoles', slug: 'consoles', name: 'Spelcomputers', sort: 2 },
  { id: 'demo-cat-accessoires', slug: 'accessoires', name: 'Accessoires', sort: 3 },
  { id: 'demo-cat-retro', slug: 'retro', name: 'Retro & Game Boy', sort: 4 },
]

type Seed = {
  slug: string
  name: string
  brand: string
  category: 'apple' | 'gaming' | 'consoles' | 'accessoires' | 'retro'
  price: number
  compareAt?: number
  badge?: Product['badge']
  featured?: boolean
  condition?: Product['condition']
  description: string
  specs?: [string, string][]
}

const seeds: Seed[] = [
  {
    slug: 'voorbeeld-airpods-pro-2',
    name: 'AirPods Pro (2e generatie)',
    brand: 'Apple',
    category: 'apple',
    price: 27900,
    badge: 'new',
    featured: true,
    description: 'Draadloze oordopjes met actieve ruisonderdrukking en USB-C-oplaadcase.',
    specs: [
      ['Aansluiting', 'USB-C'],
      ['Ruisonderdrukking', 'Ja'],
    ],
  },
  {
    slug: 'voorbeeld-iphone-15',
    name: 'iPhone 15 128 GB',
    brand: 'Apple',
    category: 'apple',
    price: 94900,
    badge: 'popular',
    featured: true,
    description: 'Smartphone met 6,1-inch scherm, USB-C en dubbele camera.',
    specs: [
      ['Opslag', '128 GB'],
      ['Scherm', '6,1 inch'],
    ],
  },
  {
    slug: 'voorbeeld-ipad-air',
    name: 'iPad Air 11-inch',
    brand: 'Apple',
    category: 'apple',
    price: 69900,
    description: 'Dunne en lichte tablet voor werk, school en creativiteit.',
  },
  {
    slug: 'voorbeeld-macbook-air',
    name: 'MacBook Air 13-inch',
    brand: 'Apple',
    category: 'apple',
    price: 119900,
    description: 'Stille, lichte laptop met een accu die de hele dag meegaat.',
  },
  {
    slug: 'voorbeeld-playstation-5-slim',
    name: 'PlayStation 5 Slim',
    brand: 'Sony',
    category: 'consoles',
    price: 49900,
    compareAt: 54900,
    badge: 'sale',
    featured: true,
    description: 'Spelcomputer met snelle SSD en DualSense draadloze controller.',
  },
  {
    slug: 'voorbeeld-xbox-series-x',
    name: 'Xbox Series X',
    brand: 'Microsoft',
    category: 'consoles',
    price: 49900,
    badge: 'new',
    featured: true,
    description: 'Krachtige spelcomputer voor 4K-gaming met 1 TB opslag.',
  },
  {
    slug: 'voorbeeld-nintendo-switch-oled',
    name: 'Nintendo Switch OLED',
    brand: 'Nintendo',
    category: 'consoles',
    price: 34900,
    badge: 'popular',
    featured: true,
    description: 'Spelcomputer voor thuis en onderweg met 7-inch OLED-scherm.',
  },
  {
    slug: 'voorbeeld-dualsense-controller',
    name: 'DualSense draadloze controller',
    brand: 'Sony',
    category: 'accessoires',
    price: 7499,
    description: 'Controller met haptische feedback en adaptieve triggers.',
  },
  {
    slug: 'voorbeeld-xbox-wireless-controller',
    name: 'Xbox Wireless Controller',
    brand: 'Microsoft',
    category: 'gaming',
    price: 5999,
    description: 'Draadloze controller voor Xbox, pc en mobiel.',
  },
  {
    slug: 'voorbeeld-switch-pro-controller',
    name: 'Nintendo Switch Pro Controller',
    brand: 'Nintendo',
    category: 'gaming',
    price: 6999,
    description: 'Comfortabele controller voor lange gamesessies.',
  },
  {
    slug: 'voorbeeld-game-boy-color',
    name: 'Game Boy Color (gebruikt, getest)',
    brand: 'Nintendo',
    category: 'retro',
    price: 11900,
    condition: 'used',
    description: 'Gebruikte Game Boy Color, schoongemaakt en getest.',
  },
]

export const DEMO_PRODUCTS: Product[] = seeds.map((s, i) => {
  const cat = DEMO_CATEGORIES.find((c) => c.slug === s.category)!
  return {
    id: `demo-${s.slug}`,
    slug: s.slug,
    name: s.name,
    description: `${s.description} Dit is een voorbeeldproduct: het is (nog) niet te koop.`,
    categoryId: cat.id,
    categoryName: cat.name,
    categorySlug: cat.slug,
    brand: s.brand,
    priceCents: s.price,
    compareAtCents: s.compareAt ?? null,
    badge: s.badge ?? null,
    featured: s.featured ?? false,
    soldCount: 0,
    stock: 0,
    condition: s.condition ?? 'new',
    specs: (s.specs ?? []).map(([label, value]) => ({ label, value })),
    active: true,
    images: [],
    // newest first in the same order as the list
    createdAt: new Date(Date.UTC(2026, 0, 1) - i * 60_000).toISOString(),
    demo: true,
  }
})
