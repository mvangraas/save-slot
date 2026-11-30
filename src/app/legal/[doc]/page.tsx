import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { LegalText } from '@/components/legal/LegalText'
import { readShopConfig } from '@/config/shop'
import { LEGAL_TITLES, type LegalDoc } from '@/content/legal'
import { legalText } from '@/lib/shop/availability'

const DOCS = Object.keys(LEGAL_TITLES) as LegalDoc[]
const isDoc = (v: string): v is LegalDoc => (DOCS as string[]).includes(v)

export function generateStaticParams() {
  return DOCS.map((doc) => ({ doc }))
}

export async function generateMetadata({ params }: PageProps<'/legal/[doc]'>): Promise<Metadata> {
  const { doc } = await params
  return isDoc(doc) ? { title: LEGAL_TITLES[doc] } : { title: 'Niet gevonden' }
}

export default async function LegalPage({ params }: PageProps<'/legal/[doc]'>) {
  const { doc } = await params
  if (!isDoc(doc)) notFound()
  const text = legalText(doc)
  const b = readShopConfig().business
  return (
    <article className="mx-auto max-w-prose space-y-6 card p-6 sm:p-10">
      <h1 className="font-heading text-3xl leading-tight">{LEGAL_TITLES[doc]}</h1>
      {text ? (
        <>
          <LegalText text={text} />
          {b ? (
            <p className="border-t border-line pt-4 text-sm">
              {b.legalName} · KvK {b.kvk}
              {b.vatId ? ` · btw ${b.vatId}` : ''} · {b.email}
            </p>
          ) : null}
        </>
      ) : (
        <p>
          Dit document is nog niet gepubliceerd. Bestellen en reparaties aanvragen blijven gesloten
          tot het online staat.
        </p>
      )}
    </article>
  )
}
