import { z } from 'zod'
import { checkbox, optionalText, priceSchema } from '@/lib/backend/schemas'
import {
  DELIVERY_METHODS,
  ORDER_STATUSES,
  PRODUCT_BADGES,
  PRODUCT_CONDITIONS,
  PRODUCT_SORTS,
  REPAIR_STATUSES,
} from './types'

const emailSchema = z.string().trim().toLowerCase().pipe(z.email('Vul een geldig e-mailadres in.'))
const name = z.string().trim().min(2, 'Vul je naam in.').max(120)
const phone = z
  .string()
  .trim()
  .regex(/^\+?[0-9 ()-]{6,20}$/, 'Vul een geldig telefoonnummer in.')

/** Discount codes: letters, numbers and dashes, stored in capitals. */
export const discountCodeInput = z
  .string()
  .trim()
  .toUpperCase()
  .max(30)
  .optional()
  .transform((v) => (v ? v : null))
  .refine((v) => v === null || /^[A-Z0-9-]{3,30}$/.test(v), 'Deze kortingscode is ongeldig.')

/** One cart line as sent by the browser. Prices are never taken from the client. */
export const cartSchema = z
  .array(
    z.object({
      productId: z.string().min(1).max(80),
      quantity: z.number().int().min(1).max(10),
    }),
  )
  .min(1, 'Je winkelwagen is leeg.')
  .max(30)

const postalCode = z.string().trim().toUpperCase().max(10)

export const checkoutSchema = z
  .object({
    name,
    email: emailSchema,
    phone: optionalText(40),
    street: z.string().trim().min(2, 'Vul je straat in.').max(120),
    houseNumber: z.string().trim().min(1, 'Vul je huisnummer in.').max(12),
    postalCode,
    city: z.string().trim().min(2, 'Vul je woonplaats in.').max(80),
    country: z.enum(['NL', 'BE'], { message: 'We verzenden naar Nederland en België.' }),
    discountCode: discountCodeInput,
    acceptTerms: checkbox.refine((v) => v, 'Ga akkoord met de algemene voorwaarden.'),
    cart: z
      .string()
      .transform((s, ctx) => {
        try {
          return JSON.parse(s) as unknown
        } catch {
          ctx.addIssue({ code: 'custom', message: 'Je winkelwagen kon niet worden gelezen.' })
          return z.NEVER
        }
      })
      .pipe(cartSchema),
  })
  .superRefine((v, ctx) => {
    const re = v.country === 'NL' ? /^[1-9][0-9]{3} ?[A-Z]{2}$/ : /^[1-9][0-9]{3}$/
    if (!re.test(v.postalCode)) {
      ctx.addIssue({
        code: 'custom',
        path: ['postalCode'],
        message:
          v.country === 'NL'
            ? 'Gebruik een postcode zoals 1234 AB.'
            : 'Gebruik een postcode zoals 1000.',
      })
    }
  })

/** ?x=a&x=b → ['a', 'b'] (max 10 values of max 60 characters). */
const stringList = z
  .union([z.string(), z.array(z.string())])
  .optional()
  .transform((v) =>
    (Array.isArray(v) ? v : v ? [v] : [])
      .map((s) => s.trim())
      .filter((s) => s && s.length <= 60)
      .slice(0, 10),
  )
  .catch([])

/** Whole euros in a filter (?min=100) → cents. */
const euroFilter = z.coerce
  .number()
  .int()
  .min(0)
  .max(100000)
  .optional()
  .transform((v) => (v === undefined ? undefined : v * 100))
  .catch(undefined)

export const productQuerySchema = z.object({
  q: z.string().trim().max(80).optional().catch(undefined),
  category: stringList,
  brand: stringList,
  condition: z.enum(PRODUCT_CONDITIONS).optional().catch(undefined),
  min: euroFilter,
  max: euroFilter,
  inStock: z
    .string()
    .optional()
    .transform((v) => v === '1')
    .catch(false),
  sort: z.enum(PRODUCT_SORTS).catch('popular'),
  page: z.coerce.number().int().min(1).max(500).catch(1),
})

const today = () => new Date().toISOString().slice(0, 10)

export const repairSchema = z
  .object({
    name,
    email: emailSchema,
    phone,
    deviceId: z.string().min(1, 'Kies een apparaat.').max(80),
    issueId: z.string().min(1, 'Kies het probleem.').max(80),
    brand: optionalText(60),
    model: optionalText(60),
    serial: optionalText(60),
    description: z
      .string()
      .trim()
      .min(10, 'Beschrijf het probleem in minstens 10 tekens.')
      .max(3000),
    delivery: z.enum(DELIVERY_METHODS, { message: 'Kies hoe het apparaat bij ons komt.' }),
    preferredDate: z
      .string()
      .trim()
      .optional()
      .transform((v) => (v ? v : null))
      .refine((v) => v === null || /^\d{4}-\d{2}-\d{2}$/.test(v), 'Kies een geldige datum.'),
    consent: checkbox.refine((v) => v, 'Ga akkoord met de privacyverklaring.'),
  })
  .superRefine((v, ctx) => {
    if (v.preferredDate && v.preferredDate < today()) {
      ctx.addIssue({
        code: 'custom',
        path: ['preferredDate'],
        message: 'Kies een datum in de toekomst.',
      })
    }
  })

export const repairLookupSchema = z.object({
  number: z.string().trim().toUpperCase().max(12),
  email: emailSchema,
})

// ---- admin

const slug = z
  .string()
  .trim()
  .toLowerCase()
  .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'Gebruik kleine letters, cijfers en streepjes.')
  .max(80)

export const productFormSchema = z.object({
  name: z.string().trim().min(1, 'Vul een naam in.').max(120),
  slug,
  brand: optionalText(60),
  compareAt: priceSchema,
  badge: z
    .enum(['', ...PRODUCT_BADGES])
    .optional()
    .transform((v) => (v ? (v as (typeof PRODUCT_BADGES)[number]) : null)),
  featured: checkbox,
  description: z.string().trim().max(5000).default(''),
  categoryId: z
    .string()
    .optional()
    .transform((v) => (v ? v : null)),
  price: priceSchema.refine((v) => v !== null, 'Vul een prijs in.'),
  stock: z.coerce.number().int('Alleen hele getallen.').min(0).max(100000),
  condition: z.enum(PRODUCT_CONDITIONS),
  specs: z
    .string()
    .max(4000)
    .default('')
    .transform((s) =>
      s
        .split('\n')
        .map((line) => line.split(':'))
        .filter((parts) => parts.length >= 2 && parts[0].trim())
        .map(([label, ...rest]) => ({ label: label.trim(), value: rest.join(':').trim() }))
        .slice(0, 30),
    ),
  active: checkbox,
})

export const categoryFormSchema = z.object({
  name: z.string().trim().min(1, 'Vul een naam in.').max(60),
  slug,
})

const optionalDateTime = z
  .string()
  .trim()
  .optional()
  .transform((v, ctx) => {
    if (!v) return null
    const d = new Date(v)
    if (Number.isNaN(d.getTime())) {
      ctx.addIssue({ code: 'custom', message: 'Kies een geldige datum.' })
      return z.NEVER
    }
    return d.toISOString()
  })

export const discountFormSchema = z
  .object({
    code: z
      .string()
      .trim()
      .toUpperCase()
      .regex(/^[A-Z0-9-]{3,30}$/, 'Gebruik 3-30 hoofdletters, cijfers of streepjes.'),
    kind: z.enum(['percent', 'fixed'], { message: 'Kies een soort korting.' }),
    value: z.string().trim().min(1, 'Vul een waarde in.'),
    minOrder: priceSchema,
    startsAt: optionalDateTime,
    endsAt: optionalDateTime,
    maxUses: z
      .string()
      .trim()
      .optional()
      .transform((v, ctx) => {
        if (!v) return null
        const n = Number(v)
        if (!Number.isInteger(n) || n < 1 || n > 1_000_000) {
          ctx.addIssue({ code: 'custom', message: 'Vul een heel getal van 1 of meer in.' })
          return z.NEVER
        }
        return n
      }),
    active: checkbox,
  })
  .transform((v, ctx) => {
    let value: number
    if (v.kind === 'percent') {
      value = Number(v.value.replace(',', '.').replace('%', ''))
      if (!Number.isInteger(value) || value < 1 || value > 100) {
        ctx.addIssue({ code: 'custom', path: ['value'], message: 'Een percentage van 1 tot 100.' })
        return z.NEVER
      }
    } else {
      const euro = Number(v.value.replace(/[€\s]/g, '').replace(',', '.'))
      if (!Number.isFinite(euro) || euro <= 0 || euro > 100000) {
        ctx.addIssue({ code: 'custom', path: ['value'], message: 'Vul een bedrag in euro in.' })
        return z.NEVER
      }
      value = Math.round(euro * 100)
    }
    if (v.startsAt && v.endsAt && v.endsAt <= v.startsAt) {
      ctx.addIssue({
        code: 'custom',
        path: ['endsAt'],
        message: 'Het einde moet na het begin liggen.',
      })
      return z.NEVER
    }
    return {
      code: v.code,
      kind: v.kind,
      value,
      minOrderCents: v.minOrder ?? 0,
      startsAt: v.startsAt,
      endsAt: v.endsAt,
      maxUses: v.maxUses,
      active: v.active,
    }
  })

export const orderStatusSchema = z.enum(ORDER_STATUSES)
export const repairStatusSchema = z.enum(REPAIR_STATUSES)

const optionalInt = z
  .string()
  .trim()
  .optional()
  .transform((v, ctx) => {
    if (!v) return null
    const n = Number(v)
    if (!Number.isInteger(n) || n < 0 || n > 365) {
      ctx.addIssue({ code: 'custom', message: 'Een heel aantal dagen.' })
      return z.NEVER
    }
    return n
  })

export const repairPriceSchema = z
  .object({
    deviceId: z.string().min(1).max(80),
    issueId: z.string().min(1).max(80),
    priceFrom: priceSchema,
    priceTo: priceSchema,
    daysMin: optionalInt,
    daysMax: optionalInt,
  })
  .superRefine((v, ctx) => {
    if (v.priceFrom !== null && v.priceTo !== null && v.priceTo < v.priceFrom) {
      ctx.addIssue({
        code: 'custom',
        path: ['priceTo'],
        message: '“Tot” moet minstens “vanaf” zijn.',
      })
    }
    if (v.daysMin !== null && v.daysMax !== null && v.daysMax < v.daysMin) {
      ctx.addIssue({
        code: 'custom',
        path: ['daysMax'],
        message: 'Maximum moet minstens het minimum zijn.',
      })
    }
  })
