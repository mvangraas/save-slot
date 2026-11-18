'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import type { IconKey } from '@/lib/achievements/definitions'
import { cn } from '@/lib/cn'
import { playSound } from '@/lib/sound'
import type { Platform } from '@/lib/types'
import { PixelIcon } from './PixelIcon'

type Unlock = { code: string; name: string; icon: IconKey; platform: Platform | null }

/** Codes already announced in this tab, so a re-render never repeats a toast. */
const announced = new Set<string>()

const tone = {
  gb: 'bg-[#a3e635] text-[#1a2e05]',
  gbc: 'bg-gbc-soft text-gbc-deep',
  any: 'bg-sticker text-ink',
}

export function UnlockToast({ unlocked, cookieName }: { unlocked: Unlock[]; cookieName: string }) {
  const [queue, setQueue] = useState<Unlock[]>([])

  useEffect(() => {
    if (unlocked.length === 0) return
    document.cookie = `${cookieName}=; Max-Age=0; path=/; SameSite=Lax`
    const fresh = unlocked.filter((u) => !announced.has(u.code))
    if (fresh.length === 0) return
    fresh.forEach((u) => announced.add(u.code))
    // Syncing external state (a one-shot cookie) into the toast queue.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setQueue((q) => [...q, ...fresh])
    playSound('unlock')
  }, [unlocked, cookieName])

  useEffect(() => {
    if (queue.length === 0) return
    const timer = setTimeout(() => setQueue((q) => q.slice(1)), 6000)
    return () => clearTimeout(timer)
  }, [queue])

  const visible = queue.slice(-3)
  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed inset-x-4 bottom-24 z-50 flex flex-col items-center gap-2 sm:inset-x-auto sm:right-6 sm:bottom-6 sm:items-end"
    >
      {visible.map((u) => (
        <div
          key={u.code}
          className="border-gradient pointer-events-auto flex w-full max-w-sm animate-toast-in items-center gap-3 rounded-2xl glass !bg-surface/95 p-3 text-fg shadow-[0_30px_60px_-20px_rgb(0_0_0/0.85),0_0_40px_-15px_rgb(139_92_246/0.7)]"
        >
          <span
            className={cn(
              'grid size-12 shrink-0 animate-sticker-pop place-items-center rounded-xl',
              tone[u.platform ?? 'any'],
            )}
          >
            <PixelIcon icon={u.icon} className="size-7" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-gradient eyebrow">ACHIEVEMENT UNLOCKED</p>
            <p className="truncate font-heading text-base">{u.name}</p>
            <Link href="/achievements" className="text-xs text-fg-muted underline hover:text-fg">
              View sticker sheet
            </Link>
          </div>
          <button
            type="button"
            onClick={() => setQueue((q) => q.filter((x) => x.code !== u.code))}
            className="grid size-11 shrink-0 place-items-center rounded-xl text-fg-muted transition-colors hover:bg-fg/[0.06] hover:text-fg"
            aria-label={`Dismiss ${u.name}`}
          >
            ✕
          </button>
        </div>
      ))}
    </div>
  )
}
