import type { Metadata } from 'next'
import { RepairLookup } from '@/components/repairs/RepairLookup'

export const metadata: Metadata = {
  title: 'Reparatiestatus',
  description: 'Volg de status van je reparatie met je reparatienummer.',
}

export default function RepairStatusLookupPage() {
  return (
    <div className="space-y-8">
      <header className="space-y-2">
        <h1 className="font-heading text-3xl leading-tight sm:text-5xl">Reparatiestatus</h1>
        <p className="max-w-prose text-fg-muted">
          Vul het reparatienummer uit je bevestiging in en het e-mailadres dat je gebruikte.
        </p>
      </header>
      <RepairLookup />
    </div>
  )
}
