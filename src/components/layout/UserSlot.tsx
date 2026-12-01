import Link from 'next/link'
import { Icon } from '@/components/ui/Icon'
import { getSessionUser } from '@/lib/backend'

const cls =
  'inline-flex size-11 items-center justify-center rounded-xl border border-line bg-surface text-fg transition-colors hover:border-primary hover:text-primary'

/**
 * Account button in the header. Reads the session (request-time data), so it must
 * be rendered inside <Suspense>.
 */
export async function UserSlot() {
  const user = await getSessionUser()
  if (!user) {
    return (
      <Link href="/login" className={cls} title="Inloggen">
        <Icon name="user" />
        <span className="sr-only">Inloggen</span>
      </Link>
    )
  }
  const name = user.email.split('@')[0] || 'speler'
  return (
    <Link href="/settings" className={cls} title={`Ingelogd als ${user.email}`}>
      <span
        aria-hidden
        className="grid size-8 place-items-center rounded-full bg-primary text-xs font-bold text-on-primary uppercase ring-2 ring-bg"
      >
        {name.slice(0, 1)}
      </span>
      <span className="sr-only">Mijn account ({name})</span>
    </Link>
  )
}

export function UserSlotFallback() {
  return (
    <span aria-hidden className={cls}>
      <Icon name="user" />
    </span>
  )
}
