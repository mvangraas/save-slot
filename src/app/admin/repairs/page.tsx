import Link from 'next/link'
import { Suspense } from 'react'
import { LoadingState } from '@/components/retro/LoadingState'
import { formatDateNl } from '@/lib/format'
import { getShopStore, requireAdmin } from '@/lib/shop'
import { repairStatusSchema } from '@/lib/shop/schemas'
import { deliveryLabel, REPAIR_STATUSES, repairStatusLabel } from '@/lib/shop/types'

export const metadata = { title: 'Reparaties' }

export default function AdminRepairs(props: PageProps<'/admin/repairs'>) {
  return (
    <Suspense fallback={<LoadingState />}>
      <Body {...props} />
    </Suspense>
  )
}

async function Body({ searchParams }: PageProps<'/admin/repairs'>) {
  await requireAdmin('/admin/repairs')
  const sp = await searchParams
  const status = repairStatusSchema.safeParse(sp.status)
  const open = sp.open === '1'
  const repairs = await getShopStore().listRepairs({
    status: status.success ? status.data : undefined,
    open,
    limit: 200,
  })
  return (
    <div className="space-y-6">
      <h1 className="font-heading text-3xl leading-tight">Reparaties</h1>
      <nav aria-label="Reparaties filteren" className="flex flex-wrap gap-1">
        <Link
          href="/admin/repairs"
          className="rounded-xl bg-surface-2 px-3 py-2 font-display text-xs uppercase"
        >
          Alle
        </Link>
        <Link
          href="/admin/repairs?open=1"
          className="rounded-xl bg-surface-2 px-3 py-2 font-display text-xs uppercase"
        >
          Open
        </Link>
        {REPAIR_STATUSES.map((s) => (
          <Link
            key={s}
            href={`/admin/repairs?status=${s}`}
            aria-current={status.success && status.data === s ? 'page' : undefined}
            className="rounded-xl bg-surface-2 px-3 py-2 font-display text-xs uppercase aria-[current=page]:bg-primary aria-[current=page]:text-on-primary"
          >
            {repairStatusLabel[s]}
          </Link>
        ))}
      </nav>
      {repairs.length === 0 ? (
        <p className="text-fg-muted">Geen reparatieaanvragen.</p>
      ) : (
        <div className="overflow-x-auto" tabIndex={0} role="region" aria-label="Scrollbare tabel">
          <table className="w-full min-w-[44rem] text-left text-sm">
            <caption className="sr-only">Reparatieaanvragen</caption>
            <thead className="text-sm font-medium">
              <tr className="border-b border-line">
                <th scope="col" className="py-2 pr-3">
                  Nummer
                </th>
                <th scope="col" className="py-2 pr-3">
                  Ontvangen
                </th>
                <th scope="col" className="py-2 pr-3">
                  Device · problem
                </th>
                <th scope="col" className="py-2 pr-3">
                  Aflevering
                </th>
                <th scope="col" className="py-2">
                  Status
                </th>
              </tr>
            </thead>
            <tbody>
              {repairs.map((r) => (
                <tr key={r.id} className="border-b border-line/50">
                  <td className="py-2 pr-3">
                    <Link href={`/admin/repairs/${r.id}`} className="font-mono underline">
                      {r.number}
                    </Link>
                  </td>
                  <td className="py-2 pr-3">{formatDateNl(r.createdAt)}</td>
                  <td className="py-2 pr-3">
                    {r.deviceName} · {r.issueName}
                  </td>
                  <td className="py-2 pr-3">{deliveryLabel[r.delivery]}</td>
                  <td className="py-2">{repairStatusLabel[r.status]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
