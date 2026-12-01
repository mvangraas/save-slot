'use client'

import Link from 'next/link'
import { useState, type ReactNode } from 'react'
import { submitRepairAction } from '@/app/actions/repairs'
import { Field, FormMessage, inputCls, TextField } from '@/components/forms/Field'
import { useForm } from '@/components/forms/useForm'
import { PixelButton } from '@/components/retro/PixelButton'
import { Icon, type IconName } from '@/components/ui/Icon'
import { cn } from '@/lib/cn'
import { formDataWithShrunkImages } from '@/lib/photos/shrink'
import { estimateFor } from '@/lib/shop/estimate'
import {
  DELIVERY_METHODS,
  deliveryLabel,
  type DeliveryMethod,
  type DeviceGroup,
  type RepairCatalog,
} from '@/lib/shop/types'
import { EstimateText, formatEstimate } from './Estimate'

const groupIcon: Record<DeviceGroup, IconName> = {
  phone: 'phone',
  tablet: 'tablet',
  laptop: 'laptop',
  console: 'monitor',
  retro: 'cartridge',
}

const deliveryHint: Record<DeliveryMethod, string> = {
  appointment: 'Kies een gewenste datum; we bevestigen de afspraak per e-mail of telefoon.',
  mail_in: 'Je krijgt het verzendadres zodra we je aanvraag hebben bekeken.',
  drop_off: 'Kies een gewenste datum; we laten weten wanneer je langs kunt komen.',
}

/**
 * Three steps as in the design: pick a device (tiles), pick the problem (cards with the price
 * indication) and plan the repair (contact form). `howItWorks` sits next to step 3.
 */
export function RepairForm({
  catalog,
  minDate,
  howItWorks,
}: {
  catalog: RepairCatalog
  minDate: string
  howItWorks?: ReactNode
}) {
  const { state, pending, formProps } = useForm(submitRepairAction, {
    prepare: (form) => formDataWithShrunkImages(form, 'photos'),
  })
  const [deviceId, setDeviceId] = useState('')
  const [issueId, setIssueId] = useState('')
  const [delivery, setDelivery] = useState<DeliveryMethod>('appointment')
  const e = state.errors ?? {}
  const device = catalog.devices.find((d) => d.id === deviceId)
  const issues = catalog.issues.filter(
    (i) => !device || !i.appliesTo || i.appliesTo.includes(device.slug),
  )
  const estimate = deviceId && issueId ? estimateFor(catalog, deviceId, issueId) : null

  return (
    <form {...formProps} className="space-y-14" noValidate>
      <fieldset>
        <legend className="mb-5 font-heading text-2xl sm:text-3xl">1. Kies je apparaat</legend>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {catalog.devices.map((d) => (
            <label
              key={d.id}
              className="flex min-h-28 cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border border-line bg-surface p-3 text-center font-semibold transition-colors hover:border-primary has-[:checked]:border-primary has-[:checked]:bg-primary has-[:checked]:text-on-primary has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-focus"
            >
              <input
                type="radio"
                name="deviceId"
                value={d.id}
                checked={deviceId === d.id}
                onChange={() => {
                  setDeviceId(d.id)
                  const cur = catalog.issues.find((x) => x.id === issueId)
                  if (cur?.appliesTo && !cur.appliesTo.includes(d.slug)) setIssueId('')
                }}
                className="sr-only"
              />
              <Icon name={groupIcon[d.group]} className="size-7" />
              <span className="text-sm leading-tight">{d.name}</span>
            </label>
          ))}
        </div>
        {e.deviceId ? <ErrorText>{e.deviceId}</ErrorText> : null}
      </fieldset>

      <fieldset>
        <legend className="mb-5 font-heading text-2xl sm:text-3xl">
          2. Wat is er aan de hand{device ? ` met je ${device.name}` : ''}?
        </legend>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {issues.map((i) => {
            const est = deviceId ? estimateFor(catalog, deviceId, i.id) : null
            const { price, days } = formatEstimate(est)
            return (
              <label
                key={i.id}
                className="flex min-h-24 cursor-pointer items-center justify-between gap-3 rounded-2xl border border-line bg-surface p-4 transition-colors hover:border-primary has-[:checked]:border-primary has-[:checked]:bg-[#123f4a] has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-focus"
              >
                <input
                  type="radio"
                  name="issueId"
                  value={i.id}
                  checked={issueId === i.id}
                  onChange={() => setIssueId(i.id)}
                  className="sr-only"
                />
                <span>
                  <span className="block leading-snug font-semibold">{i.name}</span>
                  <span className="mt-0.5 block text-xs text-fg-muted">
                    {days ? `Klaar binnen ${days}` : 'Duur op aanvraag'}
                  </span>
                </span>
                <span className="shrink-0 text-right text-sm font-semibold text-primary">
                  {price ?? 'Op aanvraag'}
                </span>
              </label>
            )
          })}
        </div>
        {e.issueId ? <ErrorText>{e.issueId}</ErrorText> : null}
        <div aria-live="polite" className="mt-4 text-sm text-fg-muted">
          {deviceId && issueId ? (
            <p className="rounded-xl border border-primary/30 bg-primary/10 p-4 text-fg">
              <EstimateText estimate={estimate} />
              <span className="mt-1 block text-xs text-fg-muted">
                Dit is een indicatie, geen offerte. Je krijgt de definitieve prijs nadat we je
                apparaat hebben bekeken, en we repareren pas als jij akkoord gaat.
              </span>
            </p>
          ) : (
            <p>Kies je apparaat en het probleem om een prijsindicatie te zien.</p>
          )}
        </div>
      </fieldset>

      <div className="grid gap-10 lg:grid-cols-2">
        <div>{howItWorks}</div>
        <fieldset className="space-y-4 card p-6 sm:p-8">
          <legend className="sr-only">3. Plan je reparatie</legend>
          <p aria-hidden className="font-heading text-2xl">
            3. Plan je reparatie
          </p>
          <TextField label="Naam" name="name" autoComplete="name" error={e.name} />
          <TextField
            label="E-mail"
            name="email"
            type="email"
            autoComplete="email"
            error={e.email}
          />
          <TextField
            label="Telefoonnummer"
            name="phone"
            type="tel"
            autoComplete="tel"
            error={e.phone}
          />
          <Field label="Wat is het probleem?" error={e.description}>
            {(a11y) => (
              <textarea
                {...a11y}
                name="description"
                rows={4}
                maxLength={3000}
                placeholder="Wat gebeurt er, sinds wanneer, wat heb je al geprobeerd…"
                className={`${inputCls} py-2`}
              />
            )}
          </Field>
          <Field
            label="Hoe komt het apparaat bij ons?"
            hint={deliveryHint[delivery]}
            error={e.delivery}
          >
            {(a11y) => (
              <select
                {...a11y}
                name="delivery"
                value={delivery}
                onChange={(ev) => setDelivery(ev.target.value as DeliveryMethod)}
                className={inputCls}
              >
                {DELIVERY_METHODS.map((m) => (
                  <option key={m} value={m}>
                    {deliveryLabel[m]}
                  </option>
                ))}
              </select>
            )}
          </Field>
          {delivery !== 'mail_in' ? (
            <TextField
              label="Gewenste datum (optioneel)"
              name="preferredDate"
              type="date"
              min={minDate}
              error={e.preferredDate}
            />
          ) : null}
          <details className="group rounded-xl border border-line">
            <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between px-4 text-sm font-medium">
              Foto’s en toestelgegevens (optioneel)
              <Icon
                name="chevronDown"
                className="size-4 transition-transform group-open:rotate-180"
              />
            </summary>
            <div className="space-y-4 border-t border-line p-4">
              <Field
                label="Foto’s van het defect (max. 4)"
                hint="JPEG, PNG of WebP. Locatiegegevens worden verwijderd. Alleen de werkplaats ziet ze."
                error={e.photos}
              >
                {(a11y) => (
                  <input
                    {...a11y}
                    type="file"
                    name="photos"
                    multiple
                    accept="image/jpeg,image/png,image/webp"
                    className="text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-surface-2 file:px-4 file:py-2 file:text-sm file:font-medium file:text-fg"
                  />
                )}
              </Field>
              <div className="grid gap-4 sm:grid-cols-3">
                <TextField label="Merk" name="brand" placeholder="Bijv. Apple" error={e.brand} />
                <TextField
                  label="Model"
                  name="model"
                  placeholder="Bijv. iPhone 13"
                  error={e.model}
                />
                <TextField label="Serienummer" name="serial" error={e.serial} />
              </div>
            </div>
          </details>
          <label className="flex items-start gap-2 text-sm">
            <input
              type="checkbox"
              name="consent"
              className="mt-1 size-5"
              aria-invalid={e.consent ? true : undefined}
            />
            <span>
              Ik ga ermee akkoord dat mijn gegevens en foto’s worden gebruikt voor deze reparatie,
              zoals beschreven in de{' '}
              <Link href="/legal/privacy" target="_blank" className="text-primary underline">
                privacyverklaring
              </Link>
              .
            </span>
          </label>
          {e.consent ? <ErrorText>{e.consent}</ErrorText> : null}
          <PixelButton type="submit" variant="cta" size="lg" className="w-full" disabled={pending}>
            {pending ? 'Versturen…' : 'Afspraak aanvragen'}
          </PixelButton>
          <p className="text-xs text-fg-muted">
            Een aanvraag is gratis en vrijblijvend. Je betaalt nooit voordat je akkoord bent met de
            definitieve prijs.
          </p>
          <FormMessage ok={state.ok} message={state.message} />
        </fieldset>
      </div>
    </form>
  )
}

function ErrorText({ children }: { children: React.ReactNode }) {
  return (
    <p role="alert" className={cn('mt-3 text-sm font-medium text-danger')}>
      {children}
    </p>
  )
}
