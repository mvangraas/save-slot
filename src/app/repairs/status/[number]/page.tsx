import { connection } from 'next/server'
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Suspense } from 'react'
import { EstimateText } from '@/components/repairs/Estimate'
import { RepairTimeline } from '@/components/repairs/RepairTimeline'
import { LcdPanel } from '@/components/retro/LcdPanel'
import { LoadingState } from '@/components/retro/LoadingState'
import { formatPrice } from '@/lib/format'
import { getShopStore } from '@/lib/shop'
import { deliveryLabel } from '@/lib/shop/types'
import { hashToken, isReference } from '@/lib/shop/util'

export const metadata: Metadata = { title: 'Je reparatie', robots: { index: false } }

export default function RepairStatusPage(props: PageProps<'/repairs/status/[number]'>) {
  return (
    <Suspense fallback={<LoadingState label="Reparatie controleren" />}>
      <Body {...props} />
    </Suspense>
  )
}

async function Body({ params, searchParams }: PageProps<'/repairs/status/[number]'>) {
  await connection()
  const { number } = await params
  const sp = await searchParams
  const token = typeof sp.t === 'string' ? sp.t : ''
  if (!isReference('RS', number) || !token) notFound()
  const r = await getShopStore().getRepairByNumber(number)
  if (!r || r.tokenHash !== hashToken(token)) notFound()
  const isNew = sp.new === '1'

  return (
    <div className="space-y-8">
      <LcdPanel as="section" aria-labelledby="repair-title" screenClassName="text-center">
        <h1 id="repair-title" className="font-heading text-xl leading-tight">
          {isNew ? 'AANVRAAG ONTVANGEN' : 'JE REPARATIE'}
        </h1>
        <p className="mt-3 text-sm">Je reparatienummer</p>
        <p className="mt-1 font-heading text-2xl leading-tight">{r.number}</p>
        <p className="mt-3 text-xs">
          Bewaar dit nummer (of deze pagina). Hiermee en met je e-mailadres volg je de status via{' '}
          <Link href="/repairs/status" className="underline">
            Reparatiestatus
          </Link>
          .
        </p>
      </LcdPanel>

      <section
        aria-labelledby="details-title"
        className="space-y-2 rounded-2xl border border-glass-border bg-surface p-5 text-sm"
      >
        <h2 id="details-title" className="font-heading text-lg">
          {r.deviceName} · {r.issueName}
        </h2>
        <p>{r.description}</p>
        <p>
          <strong>Aflevering:</strong> {deliveryLabel[r.delivery]}
          {r.preferredDate ? ` · gewenste datum ${r.preferredDate}` : ''}
        </p>
        <p>
          {r.finalPriceCents !== null ? (
            <>
              <strong>Definitieve prijs:</strong> {formatPrice(r.finalPriceCents)}
            </>
          ) : (
            <EstimateText estimate={r.estimate} />
          )}
        </p>
        <p className="text-xs text-fg-muted">
          Een indicatie is geen offerte. We stemmen de definitieve prijs vóór de reparatie met je af
          en je betaalt nooit voordat je akkoord bent.
        </p>
      </section>

      <section aria-labelledby="progress-title" className="space-y-3">
        <h2 id="progress-title" className="font-heading text-lg">
          Voortgang
        </h2>
        <RepairTimeline status={r.status} events={r.events} />
      </section>
    </div>
  )
}
