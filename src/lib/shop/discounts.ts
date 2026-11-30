import type { DiscountCode } from './types'
import { discountFor } from './util'

/** Checks a code against the cart subtotal. Returns the discount in cents or a Dutch message. */
export function evaluateDiscount(
  code: DiscountCode | null,
  subtotalCents: number,
  now = new Date(),
): { ok: true; cents: number; code: string } | { ok: false; error: string } {
  if (!code || !code.active) return { ok: false, error: 'Deze kortingscode bestaat niet.' }
  if (code.startsAt && new Date(code.startsAt) > now) {
    return { ok: false, error: 'Deze kortingscode is nog niet geldig.' }
  }
  if (code.endsAt && new Date(code.endsAt) <= now) {
    return { ok: false, error: 'Deze kortingscode is verlopen.' }
  }
  if (code.maxUses !== null && code.uses >= code.maxUses) {
    return { ok: false, error: 'Deze kortingscode is al te vaak gebruikt.' }
  }
  if (subtotalCents < code.minOrderCents) {
    const min = (code.minOrderCents / 100).toLocaleString('nl-NL', {
      style: 'currency',
      currency: 'EUR',
    })
    return { ok: false, error: `Deze kortingscode geldt vanaf ${min}.` }
  }
  return { ok: true, cents: discountFor(code, subtotalCents), code: code.code }
}

export function describeDiscount(code: Pick<DiscountCode, 'kind' | 'value'>) {
  return code.kind === 'percent'
    ? `${code.value}% korting`
    : `${(code.value / 100).toLocaleString('nl-NL', { style: 'currency', currency: 'EUR' })} korting`
}
