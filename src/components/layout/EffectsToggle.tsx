'use client'

import { EFFECTS_KEY } from '@/config/boot-script'
import { setHtmlAttribute, useHtmlAttribute } from '@/lib/html-attr-store'

/** "Reduce effects": turns off scanlines and animations, on top of the OS setting. */
export function EffectsToggle() {
  const reduced = useHtmlAttribute('data-effects') === 'reduced'
  return (
    <button
      type="button"
      role="switch"
      aria-checked={reduced}
      onClick={() => setHtmlAttribute('data-effects', reduced ? 'full' : 'reduced', EFFECTS_KEY)}
      className="inline-flex min-h-11 items-center gap-2 text-sm text-fg-muted hover:text-fg"
    >
      <span
        aria-hidden
        className={`inline-block h-5 w-9 rounded-full p-0.5 transition-colors ${reduced ? 'bg-linear-90 from-[#7c3aed] to-[#2563eb]' : 'bg-fg/15'}`}
      >
        <span
          className={`block size-4 rounded-full bg-white shadow transition-transform ${reduced ? 'translate-x-4' : ''}`}
        />
      </span>
      Reduce effects
    </button>
  )
}
