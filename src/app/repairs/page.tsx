import { connection } from 'next/server'
import type { Metadata } from 'next'
import Link from 'next/link'
import { Suspense } from 'react'
import { formatEstimate } from '@/components/repairs/Estimate'
import { RepairForm } from '@/components/repairs/RepairForm'
import { PixelButton } from '@/components/retro/PixelButton'
import { DeviceArt } from '@/components/shop/DeviceArt'
import { Icon, type IconName } from '@/components/ui/Icon'
import { PageSkeleton } from '@/components/ui/Skeleton'
import { getShopStore } from '@/lib/shop'
import { repairAvailability } from '@/lib/shop/availability'
import {
  DEVICE_GROUPS,
  deviceGroupLabel,
  REPAIR_STATUSES,
  repairStatusLabel,
  type DeviceGroup,
} from '@/lib/shop/types'

export const metadata: Metadata = {
  title: 'Reparaties',
  description:
    'Reparaties voor iPhone, Samsung, iPad, MacBook, PlayStation, Xbox, Nintendo Switch en Game Boy: scherm, batterij, oplaadpoort, waterschade, HDMI en controllers. Vraag online een reparatie aan en volg de status.',
}

/** Earliest selectable appointment date (server time, after connection()). */
const tomorrow = () => new Date(new Date().getTime() + 86_400_000).toISOString().slice(0, 10)

const groupIcon: Record<DeviceGroup, IconName> = {
  phone: 'phone',
  tablet: 'tablet',
  laptop: 'laptop',
  console: 'gamepad',
  retro: 'cartridge',
}

const issueIcon: Record<string, IconName> = {
  screen: 'phone',
  battery: 'zap',
  'charging-port': 'zap',
  'water-damage': 'alert',
  hdmi: 'monitor',
  controller: 'gamepad',
  other: 'wrench',
}

const steps = [
  ['Aanvraag', 'Kies je apparaat en het probleem en stuur eventueel foto’s mee.'],
  ['Beoordeling', 'We bekijken je aanvraag en laten weten hoe het apparaat bij ons komt.'],
  [
    'Prijs akkoord',
    'Na inspectie krijg je de definitieve prijs. We repareren pas als jij akkoord gaat.',
  ],
  ['Volgen', 'Volg de status online met je reparatienummer en e-mailadres.'],
] as const

export default function RepairsPage() {
  const open = repairAvailability().open
  return (
    <div className="space-y-16 sm:space-y-24">
      <section aria-labelledby="repairs-title" className="relative">
        <div className="grid items-center gap-10 lg:grid-cols-[1.1fr_1fr]">
          <div>
            <p className="text-gradient eyebrow">Reparatieservice</p>
            <h1 id="repairs-title" className="mt-3 font-heading text-4xl leading-tight sm:text-6xl">
              Kapot? Wij <span className="text-[#8a1fff]">maken het.</span>
            </h1>
            <p className="mt-5 max-w-xl text-lg text-fg-muted">
              Gebarsten scherm, lege batterij, een oplaadpoort die niet meer werkt of een controller
              met drift? Vraag een reparatie aan en volg elke stap met je eigen reparatienummer.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              {open ? (
                <PixelButton href="#request" size="lg">
                  Reparatie aanvragen
                  <Icon name="arrowRight" className="size-4" />
                </PixelButton>
              ) : null}
              <PixelButton href="/repairs/status" size="lg" variant="secondary">
                Status bekijken
              </PixelButton>
            </div>
          </div>
          <div aria-hidden className="relative mx-auto aspect-[4/3] w-full max-w-lg">
            <div className="absolute inset-[10%] rounded-full bg-[radial-gradient(closest-side,rgb(120_0_255/0.45),transparent)] blur-2xl" />
            <div className="absolute top-[8%] left-[6%] w-[42%] animate-float">
              <DeviceArt kind="tablet" />
            </div>
            <div className="absolute top-[18%] left-[38%] w-[34%] animate-float [animation-delay:-2s]">
              <DeviceArt kind="phone" />
            </div>
            <div className="absolute right-[2%] bottom-[2%] w-[44%] animate-float [animation-delay:-4s]">
              <DeviceArt kind="controller" />
            </div>
          </div>
        </div>
      </section>

      <Suspense fallback={<PageSkeleton label="Reparaties laden" cards={3} />}>
        <RepairCatalogSection open={open} />
      </Suspense>

      <section aria-labelledby="how-title" className="reveal">
        <h2 id="how-title" className="font-heading text-2xl sm:text-4xl">
          Zo werkt het
        </h2>
        <ol className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map(([title, text], i) => (
            <li key={title} className="card p-6">
              <span className="grid size-10 place-items-center rounded-full bg-primary font-heading text-white shadow-[0_0_20px_rgb(120_0_255/0.6)]">
                {i + 1}
              </span>
              <h3 className="mt-4 font-heading text-lg">{title}</h3>
              <p className="mt-1 text-sm text-fg-muted">{text}</p>
            </li>
          ))}
        </ol>
        <p className="mt-8 text-sm text-fg-muted">Statussen die je onderweg ziet:</p>
        <ul className="mt-2 flex flex-wrap gap-2 text-xs">
          {REPAIR_STATUSES.map((s) => (
            <li key={s} className="rounded-full border border-glass-border bg-surface px-3 py-1.5">
              {repairStatusLabel[s]}
            </li>
          ))}
        </ul>
        <p className="mt-6 text-sm text-fg-muted">
          Lees ook onze{' '}
          <Link href="/legal/warranty" className="text-primary-soft underline">
            garantievoorwaarden
          </Link>{' '}
          en{' '}
          <Link href="/legal/privacy" className="text-primary-soft underline">
            privacyverklaring
          </Link>
          .
        </p>
      </section>
    </div>
  )
}

async function RepairCatalogSection({ open }: { open: boolean }) {
  await connection() // live prices: never prerender at build time
  const catalog = await getShopStore().repairCatalog()
  const groups = DEVICE_GROUPS.map((g) => ({
    group: g,
    devices: catalog.devices.filter((d) => d.group === g),
  })).filter((g) => g.devices.length > 0)
  const mainIssues = catalog.issues.filter((i) => i.slug in issueIcon)

  return (
    <>
      <section aria-labelledby="devices-title" className="reveal">
        <h2 id="devices-title" className="font-heading text-2xl sm:text-4xl">
          Apparaten die we repareren
        </h2>
        <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {groups.map(({ group, devices }) => (
            <li key={group} className="card p-5">
              <Icon name={groupIcon[group]} className="size-7 text-primary-soft" />
              <h3 className="mt-3 font-heading text-lg">{deviceGroupLabel[group]}</h3>
              <p className="mt-1 text-sm text-fg-muted">{devices.map((d) => d.name).join(', ')}</p>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="services-title" className="reveal">
        <h2 id="services-title" className="font-heading text-2xl sm:text-4xl">
          Reparaties
        </h2>
        <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {mainIssues.map((i) => (
            <li key={i.id} className="card-hover card p-5">
              <span className="grid size-11 place-items-center rounded-xl bg-primary/15 text-primary-soft">
                <Icon name={issueIcon[i.slug]} />
              </span>
              <h3 className="mt-4 font-semibold">{i.name}</h3>
              <p className="mt-1 text-sm text-fg-muted">{i.description}</p>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="prices-title" className="reveal">
        <h2 id="prices-title" className="font-heading text-2xl sm:text-4xl">
          Prijsindicaties
        </h2>
        <p className="mt-3 max-w-2xl text-sm text-fg-muted">
          Indicaties per apparaat. “Op aanvraag” betekent dat we eerst naar het apparaat kijken. Een
          indicatie is geen offerte: de definitieve prijs hoor je vóór de reparatie.
        </p>
        <div className="mt-6 grid gap-3 lg:grid-cols-2">
          {catalog.devices.map((d) => {
            const issues = catalog.issues.filter(
              (i) => !i.appliesTo || i.appliesTo.includes(d.slug),
            )
            return (
              <details key={d.id} className="group card">
                <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-3 px-5 font-semibold">
                  <span className="flex items-center gap-3">
                    <Icon name={groupIcon[d.group]} className="text-primary-soft" />
                    {d.name}
                  </span>
                  <Icon
                    name="chevronDown"
                    className="size-4 transition-transform group-open:rotate-180"
                  />
                </summary>
                <dl className="divide-y divide-line border-t border-line px-5 text-sm">
                  {issues.map((i) => {
                    const p = catalog.prices.find((x) => x.deviceId === d.id && x.issueId === i.id)
                    const { price, days } = formatEstimate(p ?? null)
                    return (
                      <div key={i.id} className="flex items-baseline justify-between gap-4 py-2.5">
                        <dt className="text-fg-muted">{i.name}</dt>
                        <dd className="text-right">
                          {price ?? 'Op aanvraag'}
                          {days ? (
                            <span className="block text-xs text-fg-muted">{days}</span>
                          ) : null}
                        </dd>
                      </div>
                    )
                  })}
                </dl>
              </details>
            )
          })}
        </div>
      </section>

      <section aria-labelledby="request-title" id="request" className="scroll-mt-28">
        <h2 id="request-title" className="font-heading text-2xl sm:text-4xl">
          Reparatie aanvragen
        </h2>
        {open ? (
          <div className="mt-8">
            <RepairForm catalog={catalog} minDate={tomorrow()} />
          </div>
        ) : (
          <p className="mt-6 card p-6 text-fg-muted">
            Reparatieaanvragen kunnen binnenkort online. We ronden de gegevens van onze service en
            de privacyverklaring af. Kom snel terug, of{' '}
            <Link href="/contact" className="text-primary-soft underline">
              neem contact op
            </Link>
            .
          </p>
        )}
      </section>
    </>
  )
}
