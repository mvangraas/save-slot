import Link from 'next/link'
import { PixelButton } from '@/components/retro/PixelButton'
import { getSessionUser } from '@/lib/backend'

/**
 * Signed-in state in the header. Reads the session (request-time data), so it must
 * be rendered inside <Suspense>.
 */
export async function UserSlot() {
  const user = await getSessionUser()
  if (!user) {
    return (
      <PixelButton href="/login" size="sm" variant="secondary">
        Sign in
      </PixelButton>
    )
  }
  const name = user.email.split('@')[0] || 'player'
  return (
    <Link
      href="/settings"
      className="inline-flex min-h-11 max-w-44 items-center gap-2 rounded-xl px-1.5 text-sm font-medium text-fg-muted transition-colors hover:bg-fg/[0.06] hover:text-fg sm:pr-3"
      title={`Signed in as ${user.email}`}
    >
      <span
        aria-hidden
        className="grid size-8 shrink-0 place-items-center rounded-full bg-linear-120 from-[#7c3aed] to-[#22d3ee] text-xs font-bold text-white uppercase ring-2 ring-bg"
      >
        {name.slice(0, 1)}
      </span>
      <span className="hidden truncate sm:inline">{name}</span>
      <span className="sr-only">
        <span className="sm:hidden">{name} </span>(account settings)
      </span>
    </Link>
  )
}

export function UserSlotFallback() {
  return <span aria-hidden className="skeleton inline-block h-9 w-20" />
}
