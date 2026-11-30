'use client'

import { saveProductAction } from '@/app/actions/admin'
import { Field, FormMessage, inputCls, TextField } from '@/components/forms/Field'
import { useForm } from '@/components/forms/useForm'
import { PixelButton } from '@/components/retro/PixelButton'
import {
  PRODUCT_BADGES,
  PRODUCT_CONDITIONS,
  productBadgeLabel,
  productConditionLabel,
  type Category,
  type Product,
} from '@/lib/shop/types'

const euro = (cents: number | null | undefined) => (cents == null ? '' : (cents / 100).toFixed(2))

export function ProductForm({
  product,
  categories,
}: {
  product?: Product
  categories: Category[]
}) {
  const { state, pending, formProps } = useForm(saveProductAction)
  const e = state.errors ?? {}
  return (
    <form {...formProps} className="space-y-5 card p-6" noValidate>
      {product ? <input type="hidden" name="id" value={product.id} /> : null}
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField label="Naam" name="name" defaultValue={product?.name} error={e.name} />
        <TextField
          label="URL-slug"
          name="slug"
          defaultValue={product?.slug}
          hint="Kleine letters en streepjes: wordt /shop/jouw-slug"
          error={e.slug}
        />
        <TextField
          label="Merk"
          name="brand"
          defaultValue={product?.brand ?? ''}
          placeholder="Bijv. Apple, Sony, Nintendo"
          error={e.brand}
        />
        <Field label="Categorie" error={e.categoryId}>
          {(a11y) => (
            <select
              {...a11y}
              name="categoryId"
              defaultValue={product?.categoryId ?? ''}
              className={inputCls}
            >
              <option value="">Geen categorie</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          )}
        </Field>
        <TextField
          label="Prijs (€)"
          name="price"
          inputMode="decimal"
          defaultValue={euro(product?.priceCents)}
          error={e.price}
        />
        <TextField
          label="Oude prijs (€, optioneel)"
          name="compareAt"
          inputMode="decimal"
          hint="Wordt doorgestreept getoond bij een aanbieding."
          defaultValue={euro(product?.compareAtCents)}
          error={e.compareAt}
        />
        <TextField
          label="Voorraad"
          name="stock"
          type="number"
          min={0}
          defaultValue={product?.stock ?? 0}
          error={e.stock}
        />
        <Field label="Staat" error={e.condition}>
          {(a11y) => (
            <select
              {...a11y}
              name="condition"
              defaultValue={product?.condition ?? 'new'}
              className={inputCls}
            >
              {PRODUCT_CONDITIONS.map((c) => (
                <option key={c} value={c}>
                  {productConditionLabel[c]}
                </option>
              ))}
            </select>
          )}
        </Field>
        <Field label="Label" error={e.badge}>
          {(a11y) => (
            <select {...a11y} name="badge" defaultValue={product?.badge ?? ''} className={inputCls}>
              <option value="">Geen label</option>
              {PRODUCT_BADGES.map((b) => (
                <option key={b} value={b}>
                  {productBadgeLabel[b]}
                </option>
              ))}
            </select>
          )}
        </Field>
      </div>
      <Field label="Omschrijving" error={e.description}>
        {(a11y) => (
          <textarea
            {...a11y}
            name="description"
            rows={6}
            maxLength={5000}
            defaultValue={product?.description}
            className={`${inputCls} py-2`}
          />
        )}
      </Field>
      <Field
        label="Specificaties"
        hint="Eén per regel als “Label: waarde”, bijv. “Opslag: 128 GB”."
        error={e.specs}
      >
        {(a11y) => (
          <textarea
            {...a11y}
            name="specs"
            rows={4}
            defaultValue={product?.specs.map((s) => `${s.label}: ${s.value}`).join('\n')}
            className={`${inputCls} py-2 font-mono text-sm`}
          />
        )}
      </Field>
      <div className="flex flex-wrap gap-x-6 gap-y-2">
        <label className="flex min-h-11 items-center gap-2">
          <input
            type="checkbox"
            name="active"
            defaultChecked={product?.active ?? false}
            className="size-5"
          />
          Zichtbaar in de shop
        </label>
        <label className="flex min-h-11 items-center gap-2">
          <input
            type="checkbox"
            name="featured"
            defaultChecked={product?.featured ?? false}
            className="size-5"
          />
          Uitgelicht op de homepage
        </label>
      </div>
      <PixelButton type="submit" disabled={pending}>
        {pending ? 'Opslaan…' : product ? 'Product opslaan' : 'Product aanmaken'}
      </PixelButton>
      <FormMessage ok={state.ok} message={state.message} />
    </form>
  )
}
