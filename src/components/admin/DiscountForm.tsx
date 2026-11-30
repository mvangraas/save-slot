'use client'

import { saveDiscountAction } from '@/app/actions/admin'
import { Field, FormMessage, inputCls, TextField } from '@/components/forms/Field'
import { useForm } from '@/components/forms/useForm'
import { PixelButton } from '@/components/retro/PixelButton'
import type { DiscountCode } from '@/lib/shop/types'

const local = (iso: string | null) => (iso ? iso.slice(0, 16) : '')

/** Create or edit a discount code. Dates are entered in local time. */
export function DiscountForm({ discount }: { discount?: DiscountCode }) {
  const { state, pending, formProps } = useForm(saveDiscountAction)
  const e = state.errors ?? {}
  const value = discount
    ? discount.kind === 'percent'
      ? String(discount.value)
      : (discount.value / 100).toFixed(2)
    : ''
  return (
    <form {...formProps} className="space-y-4 card p-6" noValidate>
      {discount ? <input type="hidden" name="id" value={discount.id} /> : null}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <TextField
          label="Code"
          name="code"
          defaultValue={discount?.code}
          placeholder="WELKOM10"
          autoComplete="off"
          error={e.code}
        />
        <Field label="Soort" error={e.kind}>
          {(a11y) => (
            <select
              {...a11y}
              name="kind"
              defaultValue={discount?.kind ?? 'percent'}
              className={inputCls}
            >
              <option value="percent">Percentage (%)</option>
              <option value="fixed">Vast bedrag (€)</option>
            </select>
          )}
        </Field>
        <TextField
          label="Waarde"
          name="value"
          inputMode="decimal"
          defaultValue={value}
          hint="Bijv. 10 (%) of 5,00 (€)"
          error={e.value}
        />
        <TextField
          label="Minimaal bestelbedrag (€)"
          name="minOrder"
          inputMode="decimal"
          defaultValue={discount?.minOrderCents ? (discount.minOrderCents / 100).toFixed(2) : ''}
          error={e.minOrder}
        />
        <TextField
          label="Geldig vanaf (optioneel)"
          name="startsAt"
          type="datetime-local"
          defaultValue={local(discount?.startsAt ?? null)}
          error={e.startsAt}
        />
        <TextField
          label="Geldig tot (optioneel)"
          name="endsAt"
          type="datetime-local"
          defaultValue={local(discount?.endsAt ?? null)}
          error={e.endsAt}
        />
        <TextField
          label="Max. aantal keer (optioneel)"
          name="maxUses"
          type="number"
          min={1}
          defaultValue={discount?.maxUses ?? ''}
          error={e.maxUses}
        />
        <label className="flex min-h-11 items-center gap-2 self-end">
          <input
            type="checkbox"
            name="active"
            defaultChecked={discount?.active ?? true}
            className="size-5"
          />
          Actief
        </label>
      </div>
      <PixelButton type="submit" disabled={pending}>
        {pending ? 'Opslaan…' : discount ? 'Kortingscode opslaan' : 'Kortingscode aanmaken'}
      </PixelButton>
      <FormMessage ok={state.ok} message={state.message} />
    </form>
  )
}
