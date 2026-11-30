import type { Metadata } from 'next'
import Link from 'next/link'
import { Icon, type IconName } from '@/components/ui/Icon'
import { readShopConfig } from '@/config/shop'
import { LEGAL_TITLES, type LegalDoc } from '@/content/legal'

export const metadata: Metadata = {
  title: 'Contact',
  description:
    'Neem contact op met Save Slot over bestellingen, reparaties en het Game Boy-archief.',
}

export default function ContactPage() {
  const b = readShopConfig().business
  const channels: { icon: IconName; label: string; value: string; href?: string }[] = b
    ? [
        { icon: 'mail', label: 'E-mail', value: b.email, href: `mailto:${b.email}` },
        ...(b.phone
          ? [
              {
                icon: 'call' as const,
                label: 'Telefoon',
                value: b.phone,
                href: `tel:${b.phone.replace(/\s/g, '')}`,
              },
            ]
          : []),
        { icon: 'pin', label: 'Adres', value: b.address },
      ]
    : []
  return (
    <div className="space-y-12">
      <header className="max-w-2xl space-y-3">
        <p className="text-gradient eyebrow">Klantenservice</p>
        <h1 className="font-heading text-3xl leading-tight sm:text-5xl">Contact</h1>
        <p className="text-lg text-fg-muted">
          Vragen over een bestelling, een reparatie of een product? We helpen je graag.
        </p>
      </header>

      {b ? (
        <section aria-labelledby="channels-title">
          <h2 id="channels-title" className="sr-only">
            Contactgegevens
          </h2>
          <ul className="grid gap-4 sm:grid-cols-3">
            {channels.map((c) => (
              <li key={c.label} className="card p-6">
                <span className="grid size-11 place-items-center rounded-xl bg-primary/15 text-primary-soft">
                  <Icon name={c.icon} />
                </span>
                <p className="mt-4 text-sm text-fg-muted">{c.label}</p>
                {c.href ? (
                  <a href={c.href} className="font-semibold break-words hover:text-primary-soft">
                    {c.value}
                  </a>
                ) : (
                  <p className="font-semibold whitespace-pre-line">{c.value}</p>
                )}
              </li>
            ))}
          </ul>
          <p className="mt-4 text-sm text-fg-muted">
            {b.legalName} · KvK {b.kvk}
            {b.vatId ? ` · btw ${b.vatId}` : ''}
          </p>
        </section>
      ) : (
        <p className="card p-6 text-fg-muted">Onze contactgegevens verschijnen hier binnenkort.</p>
      )}

      <section aria-labelledby="links-title" className="grid gap-4 lg:grid-cols-2">
        <h2 id="links-title" className="sr-only">
          Snel naar
        </h2>
        <Link href="/repairs/status" className="group flex card-hover items-center gap-4 card p-6">
          <Icon name="wrench" className="size-7 text-primary-soft" />
          <span className="flex-1">
            <span className="block font-semibold">Reparatiestatus bekijken</span>
            <span className="text-sm text-fg-muted">Met je reparatienummer en e-mailadres</span>
          </span>
          <Icon
            name="arrowRight"
            className="size-4 transition-transform group-hover:translate-x-1"
          />
        </Link>
        <Link href="/repairs#request" className="group flex card-hover items-center gap-4 card p-6">
          <Icon name="sparkles" className="size-7 text-primary-soft" />
          <span className="flex-1">
            <span className="block font-semibold">Reparatie aanvragen</span>
            <span className="text-sm text-fg-muted">Met prijsindicatie vooraf</span>
          </span>
          <Icon
            name="arrowRight"
            className="size-4 transition-transform group-hover:translate-x-1"
          />
        </Link>
      </section>

      <section aria-labelledby="docs-title">
        <h2 id="docs-title" className="font-heading text-xl">
          Voorwaarden en beleid
        </h2>
        <ul className="mt-4 flex flex-wrap gap-2">
          {(Object.keys(LEGAL_TITLES) as LegalDoc[]).map((doc) => (
            <li key={doc}>
              <Link
                href={`/legal/${doc}`}
                className="inline-flex min-h-10 items-center rounded-full border border-glass-border bg-surface px-4 text-sm text-fg-muted hover:border-fg/25 hover:text-fg"
              >
                {LEGAL_TITLES[doc]}
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
