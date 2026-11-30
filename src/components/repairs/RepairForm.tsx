'use client'

import Link from 'next/link'
import { useState } from 'react'
import { submitRepairAction } from '@/app/actions/repairs'
import { Field, FormMessage, inputCls, TextField } from '@/components/forms/Field'
import { useForm } from '@/components/forms/useForm'
import { PixelButton } from '@/components/retro/PixelButton'
import { formDataWithShrunkImages } from '@/lib/photos/shrink'
import {
  DELIVERY_METHODS,
  DEVICE_GROUPS,
  deliveryLabel,
  deviceGroupLabel,
  type DeliveryMethod,
  type RepairCatalog,
} from '@/lib/shop/types'
import { estimateFor } from '@/lib/shop/estimate'
import { EstimateText } from './Estimate'

const deliveryHint: Record<DeliveryMethod, string> = {
  appointment: 'Kies een gewenste datum; we bevestigen de afspraak per e-mail of telefoon.',
  mail_in: 'Je krijgt het verzendadres zodra we je aanvraag hebben bekeken.',
  drop_off: 'Kies een gewenste datum; we laten weten wanneer je langs kunt komen.',
}

export function RepairForm({ catalog, minDate }: { catalog: RepairCatalog; minDate: string }) {
  const { state, pending, formProps } = useForm(submitRepairAction, {
    prepare: (form) => formDataWithShrunkImages(form, 'photos'),
  })
  const [deviceId, setDeviceId] = useState('')
  const [issueId, setIssueId] = useState('')
  const [delivery, setDelivery] = useState<DeliveryMethod | ''>('')
  const e = state.errors ?? {}
  const estimate = deviceId && issueId ? estimateFor(catalog, deviceId, issueId) : null
  const device = catalog.devices.find((d) => d.id === deviceId)
  const issues = catalog.issues.filter(
    (i) => !device || !i.appliesTo || i.appliesTo.includes(device.slug),
  )

  return (
    <form {...formProps} className="space-y-6" noValidate>
      <div className="card p-6">
        <fieldset className="space-y-4">
          <legend className="mb-4 font-heading text-lg">1. Je apparaat</legend>
          <div className="space-y-4" role="radiogroup" aria-label="Apparaat">
            {DEVICE_GROUPS.map((g) => {
              const devices = catalog.devices.filter((d) => d.group === g)
              if (devices.length === 0) return null
              return (
                <div key={g}>
                  <p className="mb-2 text-sm text-fg-muted">{deviceGroupLabel[g]}</p>
                  <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
                    {devices.map((d) => (
                      <label
                        key={d.id}
                        className="flex min-h-12 cursor-pointer items-center gap-3 rounded-xl border border-line p-3 transition-colors hover:border-fg/25 has-[:checked]:border-primary has-[:checked]:bg-primary/10"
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
                          className="size-5"
                        />
                        <span>{d.name}</span>
                      </label>
                    ))}
                  </div>
                </div>
              )
            })}
          </div>
          {e.deviceId ? <ErrorText>{e.deviceId}</ErrorText> : null}
          <div className="grid gap-4 sm:grid-cols-3">
            <TextField
              label="Merk (optioneel)"
              name="brand"
              placeholder="Bijv. Apple"
              error={e.brand}
            />
            <TextField
              label="Model (optioneel)"
              name="model"
              placeholder="Bijv. iPhone 13"
              error={e.model}
            />
            <TextField label="Serienummer (optioneel)" name="serial" error={e.serial} />
          </div>
        </fieldset>
      </div>

      <div className="card p-6">
        <fieldset className="space-y-4">
          <legend className="mb-4 font-heading text-lg">2. Het probleem</legend>
          <Field label="Wat is er aan de hand?" error={e.issueId}>
            {(a11y) => (
              <select
                {...a11y}
                name="issueId"
                value={issueId}
                onChange={(ev) => setIssueId(ev.target.value)}
                className={inputCls}
              >
                <option value="">Kies een probleem…</option>
                {issues.map((i) => (
                  <option key={i.id} value={i.id}>
                    {i.name}
                  </option>
                ))}
              </select>
            )}
          </Field>
          {issueId ? (
            <p className="text-sm text-fg-muted">
              {catalog.issues.find((i) => i.id === issueId)?.description}
            </p>
          ) : null}
          <div
            aria-live="polite"
            className="rounded-xl border border-primary/30 bg-primary/10 p-4 text-sm"
          >
            {deviceId && issueId ? (
              <>
                <EstimateText estimate={estimate} />
                <p className="mt-1 text-xs text-fg-muted">
                  Dit is een indicatie, geen offerte. Je krijgt de definitieve prijs nadat we je
                  apparaat hebben bekeken, en we repareren pas als jij akkoord gaat.
                </p>
              </>
            ) : (
              <span>Kies je apparaat en het probleem om een prijsindicatie te zien.</span>
            )}
          </div>
          <Field label="Beschrijf het probleem" error={e.description}>
            {(a11y) => (
              <textarea
                {...a11y}
                name="description"
                rows={5}
                maxLength={3000}
                placeholder="Wat gebeurt er, sinds wanneer, wat heb je al geprobeerd…"
                className={`${inputCls} py-2`}
              />
            )}
          </Field>
          <Field
            label="Foto’s van het defect (optioneel, max. 4)"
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
                className="text-sm file:mr-3 file:rounded-full file:border-0 file:bg-surface-2 file:px-4 file:py-2 file:text-sm file:font-medium file:text-fg hover:file:bg-fg/10"
              />
            )}
          </Field>
        </fieldset>
      </div>

      <div className="card p-6">
        <fieldset className="space-y-4">
          <legend className="mb-4 font-heading text-lg">3. Hoe komt het apparaat bij ons?</legend>
          <div className="grid gap-2 sm:grid-cols-3" role="radiogroup" aria-label="Aflevering">
            {DELIVERY_METHODS.map((m) => (
              <label
                key={m}
                className="flex min-h-12 cursor-pointer items-center gap-3 rounded-xl border border-line p-3 transition-colors hover:border-fg/25 has-[:checked]:border-primary has-[:checked]:bg-primary/10"
              >
                <input
                  type="radio"
                  name="delivery"
                  value={m}
                  checked={delivery === m}
                  onChange={() => setDelivery(m)}
                  className="size-5"
                />
                <span>{deliveryLabel[m]}</span>
              </label>
            ))}
          </div>
          {e.delivery ? <ErrorText>{e.delivery}</ErrorText> : null}
          {delivery ? <p className="text-sm text-fg-muted">{deliveryHint[delivery]}</p> : null}
          {delivery === 'appointment' || delivery === 'drop_off' ? (
            <TextField
              label="Gewenste datum (optioneel)"
              name="preferredDate"
              type="date"
              min={minDate}
              error={e.preferredDate}
            />
          ) : null}
        </fieldset>
      </div>

      <div className="card p-6">
        <fieldset className="grid gap-4 sm:grid-cols-3">
          <legend className="mb-4 font-heading text-lg sm:col-span-3">4. Je contactgegevens</legend>
          <TextField label="Naam" name="name" autoComplete="name" error={e.name} />
          <TextField
            label="E-mailadres"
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
        </fieldset>
      </div>

      <div className="space-y-3">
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
            <Link href="/legal/privacy" target="_blank" className="text-primary-soft underline">
              privacyverklaring
            </Link>
            .
          </span>
        </label>
        {e.consent ? <ErrorText>{e.consent}</ErrorText> : null}
        <PixelButton type="submit" size="lg" disabled={pending}>
          {pending ? 'Versturen…' : 'Reparatie aanvragen'}
        </PixelButton>
        <p className="text-xs text-fg-muted">
          Een aanvraag is gratis en vrijblijvend. Je betaalt nooit voordat je akkoord bent met de
          definitieve prijs.
        </p>
        <FormMessage ok={state.ok} message={state.message} />
      </div>
    </form>
  )
}

function ErrorText({ children }: { children: React.ReactNode }) {
  return (
    <p role="alert" className="text-sm font-medium text-danger">
      {children}
    </p>
  )
}
