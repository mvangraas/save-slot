import { connection } from 'next/server'
import type { Metadata } from 'next'
import Link from 'next/link'
import { Suspense } from 'react'
import { MASCOT, Mascot } from '@/components/brand/Mascot'
import { RepairForm } from '@/components/repairs/RepairForm'
import { PixelButton } from '@/components/retro/PixelButton'
import { PageSkeleton } from '@/components/ui/Skeleton'
import { getShopStore } from '@/lib/shop'
import { repairAvailability } from '@/lib/shop/availability'
import { REPAIR_STATUSES, repairStatusLabel } from '@/lib/shop/types'

export const metadata: Metadata = {
  title: 'Reparaties',
  description:
    'Reparaties voor iPhone, Samsung, iPad, MacBook, PlayStation, Xbox, Nintendo Switch en Game Boy: scherm, batterij, oplaadpoort, waterschade, HDMI en controllers. Vraag online een reparatie aan en volg de status.',
}

/** Earliest selectable appointment date (server time, after connection()). */
const tomorrow = () => new Date(new Date().getTime() + 86_400_000).toISOString().slice(0, 10)

const steps = [
  ['Kies je reparatie', 'Selecteer je apparaat en het probleem hierboven.'],
  ['Plan een afspraak', 'Vul het formulier in en kies een moment dat jou uitkomt.'],
  ['Weer als nieuw', 'Na jouw akkoord op de prijs repareren we het, en kun jij weer verder.'],
] as const

function HowItWorks() {
  return (
    <section aria-labelledby="how-title">
      <h2 id="how-title" className="font-heading text-2xl sm:text-3xl">
        Zo werkt het
      </h2>
      <ol className="mt-6 space-y-5">
        {steps.map(([title, text], i) => (
          <li key={title} className="flex gap-4">
            <span
              aria-hidden
              className="grid size-11 shrink-0 place-items-center rounded-xl bg-primary font-pixel text-xs text-on-primary shadow-[0_4px_0_0_var(--color-cta)]"
            >
              {i + 1}
            </span>
            <span>
              <span className="block font-heading text-lg">{title}</span>
              <span className="text-sm text-fg-muted">{text}</span>
            </span>
          </li>
        ))}
      </ol>
      <p className="mt-8 text-sm text-fg-muted">Daarna volg je de status online:</p>
      <ul className="mt-2 flex flex-wrap gap-2 text-xs">
        {REPAIR_STATUSES.map((s) => (
          <li key={s} className="rounded-full border border-line bg-surface px-3 py-1.5">
            {repairStatusLabel[s]}
          </li>
        ))}
      </ul>
      <p className="mt-6 text-sm text-fg-muted">
        Al een reparatie aangevraagd?{' '}
        <Link href="/repairs/status" className="font-semibold text-primary underline">
          Bekijk de status
        </Link>
        . Lees ook onze{' '}
        <Link href="/legal/warranty" className="text-primary underline">
          garantievoorwaarden
        </Link>
        .
      </p>
    </section>
  )
}

export default function RepairsPage() {
  const open = repairAvailability().open
  return (
    <div className="space-y-14">
      <section
        aria-labelledby="repairs-title"
        className={`relative overflow-hidden card px-6 sm:px-12 ${MASCOT ? 'pt-10 sm:pt-0' : 'py-10'}`}
      >
        <div className="grid items-end gap-6 sm:grid-cols-[1.4fr_1fr]">
          <div className="self-center sm:py-14">
            <p className="eyebrow !text-cta">Reparaties</p>
            <h1 id="repairs-title" className="mt-3 font-heading text-4xl leading-tight sm:text-5xl">
              Kapot? Wij maken het weer <span className="text-primary">heel.</span>
            </h1>
            <p className="mt-5 max-w-md text-lg text-fg-muted">
              Scherm, batterij, oplaadpoort of controller: kies je apparaat en zie direct wat we
              voor je kunnen doen.
            </p>
          </div>
          {MASCOT ? (
            <div className="relative mx-auto flex h-72 w-full max-w-xs items-end justify-center sm:h-80">
              <div
                aria-hidden
                className="absolute bottom-[-30%] left-1/2 aspect-square w-[95%] -translate-x-1/2 rounded-full bg-[#123f4a]"
              />
              <Mascot alt="De Save Slot-mascotte" className="relative h-64 sm:h-72" />
            </div>
          ) : null}
        </div>
      </section>

      <Suspense fallback={<PageSkeleton label="Reparaties laden" cards={3} />}>
        <RepairBody open={open} />
      </Suspense>
    </div>
  )
}

async function RepairBody({ open }: { open: boolean }) {
  await connection() // live prices: never prerender at build time
  const catalog = await getShopStore().repairCatalog()
  if (!open) {
    return (
      <div className="grid gap-10 lg:grid-cols-2">
        <HowItWorks />
        <div className="space-y-4 card p-6 sm:p-8">
          <p className="font-heading text-2xl">Online aanvragen kan binnenkort</p>
          <p className="text-fg-muted">
            We ronden de gegevens van onze service en de privacyverklaring af. Kom snel terug, of
            neem contact met ons op.
          </p>
          <PixelButton href="/contact" variant="cta">
            Contact opnemen
          </PixelButton>
        </div>
      </div>
    )
  }
  return (
    <section id="request" aria-label="Reparatie aanvragen" className="scroll-mt-28">
      <RepairForm catalog={catalog} minDate={tomorrow()} howItWorks={<HowItWorks />} />
    </section>
  )
}
