import { Suspense } from 'react'
import { LoadingState } from '@/components/retro/LoadingState'
import { formatDateNl, formatPrice } from '@/lib/format'
import { getShopStore, requireAdmin } from '@/lib/shop'

export const metadata = { title: 'Klanten' }

export default function AdminCustomers() {
  return (
    <Suspense fallback={<LoadingState />}>
      <Body />
    </Suspense>
  )
}

async function Body() {
  await requireAdmin('/admin/customers')
  const customers = await getShopStore().listCustomers(500)
  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <h1 className="font-heading text-3xl leading-tight">Klanten</h1>
        <p className="text-sm text-fg-muted">
          Iedereen die een bestelling plaatste, gegroepeerd op e-mailadres. Persoonsgegevens alleen
          gebruiken voor het afhandelen van bestellingen.
        </p>
      </header>
      {customers.length === 0 ? (
        <p className="text-sm text-fg-muted">Nog geen klanten.</p>
      ) : (
        <div
          className="overflow-x-auto card"
          tabIndex={0}
          role="region"
          aria-label="Klanten (scrollbare tabel)"
        >
          <table className="w-full min-w-[40rem] text-left text-sm">
            <caption className="sr-only">Klanten</caption>
            <thead>
              <tr className="border-b border-line text-xs text-fg-muted">
                <th scope="col" className="px-4 py-3">
                  Naam
                </th>
                <th scope="col" className="px-4 py-3">
                  E-mail
                </th>
                <th scope="col" className="px-4 py-3">
                  Bestellingen
                </th>
                <th scope="col" className="px-4 py-3">
                  Besteed
                </th>
                <th scope="col" className="px-4 py-3">
                  Laatste bestelling
                </th>
              </tr>
            </thead>
            <tbody>
              {customers.map((c) => (
                <tr key={c.email} className="border-b border-line last:border-0">
                  <td className="px-4 py-3">
                    {c.name}
                    {c.hasAccount ? (
                      <span className="ml-2 rounded-full bg-primary/15 px-2 py-0.5 text-xs text-primary-soft">
                        account
                      </span>
                    ) : null}
                  </td>
                  <td className="px-4 py-3">
                    <a href={`mailto:${c.email}`} className="underline">
                      {c.email}
                    </a>
                  </td>
                  <td className="px-4 py-3">
                    {c.paidOrders} betaald / {c.orders} totaal
                  </td>
                  <td className="px-4 py-3 tabular-nums">{formatPrice(c.spentCents)}</td>
                  <td className="px-4 py-3">{formatDateNl(c.lastOrderAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
