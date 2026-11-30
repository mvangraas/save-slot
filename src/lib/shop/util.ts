import { createHash, randomBytes, randomInt } from 'node:crypto'
export { estimateFor } from './estimate'

/** No 0/O, 1/I/L: easy to read out over the phone. */
const ALPHABET = '23456789ABCDEFGHJKMNPQRSTUVWXYZ'

export function referenceNumber(prefix: 'SS' | 'RS'): string {
  let s = ''
  for (let i = 0; i < 6; i++) s += ALPHABET[randomInt(ALPHABET.length)]
  return `${prefix}-${s}`
}

export const isReference = (prefix: 'SS' | 'RS', v: string) =>
  new RegExp(`^${prefix}-[${ALPHABET}]{6}$`).test(v)

/** A secret for "view your order/repair" links; only its hash is stored. */
export function newAccessToken() {
  const token = randomBytes(24).toString('base64url')
  return { token, hash: hashToken(token) }
}
export const hashToken = (token: string) => createHash('sha256').update(token).digest('hex')

export function orderTotals(
  lines: { unitPriceCents: number; quantity: number }[],
  shippingCents: number,
  freeShippingFromCents: number | null,
  discountCents = 0,
) {
  const subtotalCents = lines.reduce((n, l) => n + l.unitPriceCents * l.quantity, 0)
  const discount = Math.max(0, Math.min(subtotalCents, discountCents))
  const afterDiscount = subtotalCents - discount
  const shipping =
    freeShippingFromCents !== null && afterDiscount >= freeShippingFromCents ? 0 : shippingCents
  return {
    subtotalCents,
    discountCents: discount,
    shippingCents: shipping,
    totalCents: afterDiscount + shipping,
  }
}

export const slugify = (s: string) =>
  s
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80)

/** Factual categories only (no prices): the owner sets prices and durations in the admin. */
export const REPAIR_DEVICES = [
  { slug: 'iphone', name: 'iPhone', group: 'phone' },
  { slug: 'samsung', name: 'Samsung Galaxy', group: 'phone' },
  { slug: 'ipad', name: 'iPad', group: 'tablet' },
  { slug: 'macbook', name: 'MacBook', group: 'laptop' },
  { slug: 'playstation', name: 'PlayStation', group: 'console' },
  { slug: 'xbox', name: 'Xbox', group: 'console' },
  { slug: 'nintendo-switch', name: 'Nintendo Switch', group: 'console' },
  { slug: 'game-boy', name: 'Game Boy (origineel, DMG)', group: 'retro' },
  { slug: 'game-boy-pocket', name: 'Game Boy Pocket', group: 'retro' },
  { slug: 'game-boy-light', name: 'Game Boy Light', group: 'retro' },
  { slug: 'game-boy-color', name: 'Game Boy Color', group: 'retro' },
  { slug: 'cartridge', name: 'Game Boy-cartridge', group: 'retro' },
] as const

const MOBILE = ['iphone', 'samsung', 'ipad', 'macbook', 'nintendo-switch']
const GB = ['game-boy', 'game-boy-pocket', 'game-boy-light', 'game-boy-color']
const CONSOLES = ['playstation', 'xbox', 'nintendo-switch']

export const REPAIR_ISSUES: {
  slug: string
  name: string
  description: string
  appliesTo: string[] | null
}[] = [
  {
    slug: 'screen',
    name: 'Scherm vervangen',
    description: 'Gebarsten, gekrast of zwart scherm, strepen of geen beeld.',
    appliesTo: [...MOBILE.slice(0, 4), 'nintendo-switch', ...GB],
  },
  {
    slug: 'battery',
    name: 'Batterij vervangen',
    description: 'Batterij loopt snel leeg, zwelt op of het apparaat gaat niet aan.',
    appliesTo: [...MOBILE, ...GB],
  },
  {
    slug: 'charging-port',
    name: 'Oplaadpoort repareren',
    description: 'Laadt niet of alleen in één stand, losse of vuile poort.',
    appliesTo: MOBILE,
  },
  {
    slug: 'water-damage',
    name: 'Waterschade',
    description: 'Apparaat nat geworden of gaat niet meer aan na vocht.',
    appliesTo: MOBILE,
  },
  {
    slug: 'hdmi',
    name: 'HDMI-poort repareren',
    description: 'Geen beeld op de tv, beschadigde of losse HDMI-poort.',
    appliesTo: CONSOLES,
  },
  {
    slug: 'controller',
    name: 'Controller repareren',
    description: 'Drift, knoppen of triggers die niet werken, laadproblemen.',
    appliesTo: CONSOLES,
  },
  {
    slug: 'buttons',
    name: 'Knoppen',
    description: 'Plakkende, slecht reagerende of ontbrekende knoppen.',
    appliesTo: GB,
  },
  {
    slug: 'sound',
    name: 'Geluid',
    description: 'Geen geluid, krakende speaker of kapotte koptelefoonaansluiting.',
    appliesTo: GB,
  },
  {
    slug: 'connector',
    name: 'Cartridgeslot of linkpoort',
    description: 'Spellen laden niet goed, beschadigde connector of linkpoort.',
    appliesTo: GB,
  },
  {
    slug: 'save-battery',
    name: 'Save-batterij cartridge',
    description: 'Opgeslagen spellen verdwijnen: de batterij in de cartridge is leeg.',
    appliesTo: ['cartridge'],
  },
  {
    slug: 'software',
    name: 'Spel start niet',
    description: 'Vastlopers, glitches of een cartridge die niet opstart.',
    appliesTo: ['cartridge'],
  },
  {
    slug: 'other',
    name: 'Overige reparaties',
    description: 'Beschrijf het probleem, dan kijken we ernaar.',
    appliesTo: null,
  },
]

/** Discount for a subtotal; never more than the subtotal itself. */
export function discountFor(
  code: { kind: 'percent' | 'fixed'; value: number },
  subtotalCents: number,
): number {
  const raw = code.kind === 'percent' ? Math.round((subtotalCents * code.value) / 100) : code.value
  return Math.max(0, Math.min(subtotalCents, raw))
}
