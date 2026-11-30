import { formatPrice } from '@/lib/format'
import type { RepairPrice } from '@/lib/shop/types'

type Est = Pick<RepairPrice, 'priceFromCents' | 'priceToCents' | 'daysMin' | 'daysMax'> | null

export function formatEstimate(e: Est) {
  const price =
    e?.priceFromCents == null
      ? null
      : e.priceToCents != null && e.priceToCents !== e.priceFromCents
        ? `${formatPrice(e.priceFromCents)} – ${formatPrice(e.priceToCents)}`
        : `vanaf ${formatPrice(e.priceFromCents)}`
  const days =
    e?.daysMin == null
      ? null
      : e.daysMax != null && e.daysMax !== e.daysMin
        ? `${e.daysMin}–${e.daysMax} werkdagen`
        : `ongeveer ${e.daysMin} ${e.daysMin === 1 ? 'werkdag' : 'werkdagen'}`
  return { price, days }
}

/** Always labelled as an indication; the final price is a separate, confirmed amount. */
export function EstimateText({ estimate }: { estimate: Est }) {
  const { price, days } = formatEstimate(estimate)
  return (
    <span>
      <strong>Prijsindicatie:</strong> {price ?? 'op aanvraag'}
      {' · '}
      <strong>Verwachte duur:</strong> {days ?? 'op aanvraag'}
    </span>
  )
}
