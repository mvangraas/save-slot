import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { connection } from 'next/server'
import { Suspense } from 'react'
import { MyCabinet } from '@/components/home/MyCabinet'
import { Icon, type IconName } from '@/components/ui/Icon'
import { PageSkeleton } from '@/components/ui/Skeleton'
import { getSessionUser } from '@/lib/backend'

export const metadata: Metadata = { title: 'Mijn account', robots: { index: false } }

const links: { href: string; icon: IconName; title: string; text: string }[] = [
  {
    href: '/settings',
    icon: 'user',
    title: 'Instellingen',
    text: 'Profiel, privacy en je gegevens',
  },
  { href: '/repairs/status', icon: 'wrench', title: 'Reparatiestatus', text: 'Volg je reparatie' },
  { href: '/shop/cart', icon: 'cart', title: 'Winkelwagen', text: 'Bekijk je winkelwagen' },
  { href: '/collection', icon: 'library', title: 'Mijn collectie', text: 'Je Game Boy-collectie' },
]

export default function AccountPage() {
  return (
    <Suspense fallback={<PageSkeleton label="Account laden" cards={4} />}>
      <Body />
    </Suspense>
  )
}

async function Body() {
  await connection()
  const user = await getSessionUser()
  if (!user) redirect('/login?next=%2Faccount')
  return (
    <div className="space-y-14">
      <header className="space-y-2">
        <p className="text-gradient eyebrow">Account</p>
        <h1 className="font-heading text-3xl leading-tight sm:text-5xl">Mijn account</h1>
        <p className="text-fg-muted">Ingelogd als {user.email}</p>
      </header>
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {links.map((l) => (
          <li key={l.href}>
            <Link href={l.href} className="group flex h-full card-hover flex-col card p-5">
              <Icon name={l.icon} className="size-7 text-primary-soft" />
              <span className="mt-3 font-semibold">{l.title}</span>
              <span className="text-sm text-fg-muted">{l.text}</span>
            </Link>
          </li>
        ))}
      </ul>
      <MyCabinet />
    </div>
  )
}
