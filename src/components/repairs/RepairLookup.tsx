'use client'

import { lookupRepairAction, type RepairLookupState } from '@/app/actions/repairs'
import { FormMessage, TextField } from '@/components/forms/Field'
import { useForm } from '@/components/forms/useForm'
import { PixelButton } from '@/components/retro/PixelButton'
import { formatPrice } from '@/lib/format'
import { EstimateText } from './Estimate'
import { RepairTimeline } from './RepairTimeline'

export function RepairLookup() {
  const { state, pending, formProps } = useForm<RepairLookupState>(lookupRepairAction)
  const r = state.repair
  return (
    <div className="space-y-6">
      <form {...formProps} className="grid gap-4 card p-6 sm:grid-cols-[1fr_2fr_auto]" noValidate>
        <TextField
          label="Reparatienummer"
          name="number"
          placeholder="RS-XXXXXX"
          autoComplete="off"
          error={state.errors?.number}
        />
        <TextField
          label="E-mailadres van de aanvraag"
          name="email"
          type="email"
          autoComplete="email"
          error={state.errors?.email}
        />
        <div className="flex items-end">
          <PixelButton type="submit" disabled={pending}>
            {pending ? 'Zoeken…' : 'Status tonen'}
          </PixelButton>
        </div>
      </form>
      {!state.ok ? <FormMessage ok={false} message={state.message} /> : null}
      {r ? (
        <section aria-labelledby="result-title" className="space-y-4">
          <h2 id="result-title" className="font-heading text-lg">
            {r.number} · {r.deviceName} · {r.issueName}
          </h2>
          <RepairTimeline status={r.status} events={r.events} />
          <p className="text-sm">
            {r.finalPriceCents !== null ? (
              <>
                <strong>Definitieve prijs:</strong> {formatPrice(r.finalPriceCents)}
              </>
            ) : (
              <EstimateText estimate={r.estimate} />
            )}
          </p>
        </section>
      ) : null}
    </div>
  )
}
