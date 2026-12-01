'use client'

import { useRouter } from 'next/navigation'
import { useEffect, useId, useRef, useState } from 'react'
import { Icon } from '@/components/ui/Icon'

/** Header search: a small popover that searches the shop. */
export function SearchButton() {
  const [open, setOpen] = useState(false)
  const id = useId()
  const input = useRef<HTMLInputElement>(null)
  const button = useRef<HTMLButtonElement>(null)
  const router = useRouter()

  useEffect(() => {
    if (!open) return
    input.current?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false)
        button.current?.focus()
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open])

  return (
    <div className="relative">
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((v) => !v)}
        className="inline-flex size-11 items-center justify-center rounded-xl border border-line bg-surface text-fg transition-colors hover:border-primary hover:text-primary"
      >
        <Icon name={open ? 'close' : 'search'} />
        <span className="sr-only">{open ? 'Zoeken sluiten' : 'Zoeken'}</span>
      </button>
      {open ? (
        <form
          id={id}
          role="search"
          action="/shop"
          onSubmit={(e) => {
            e.preventDefault()
            const q = new FormData(e.currentTarget).get('q')?.toString().trim() ?? ''
            setOpen(false)
            router.push(q ? `/shop?q=${encodeURIComponent(q)}` : '/shop')
          }}
          className="fixed inset-x-3 top-[4.5rem] z-50 flex items-center gap-2 rounded-2xl glass !bg-surface p-2 shadow-[0_30px_60px_-20px_rgb(0_0_0/0.9)] transition-[opacity,transform] duration-200 sm:absolute sm:inset-x-auto sm:top-[calc(100%+0.5rem)] sm:right-0 sm:w-96 starting:-translate-y-1 starting:opacity-0"
        >
          <label htmlFor={`${id}-q`} className="sr-only">
            Zoek in de shop
          </label>
          <Icon name="search" className="ml-2 text-fg-muted" />
          <input
            ref={input}
            id={`${id}-q`}
            name="q"
            type="search"
            placeholder="Zoek op product of merk…"
            className="min-h-11 flex-1 bg-transparent px-1 text-base text-fg placeholder:text-fg-muted focus:outline-none"
          />
          <button
            type="submit"
            className="min-h-10 rounded-full bg-primary px-4 text-sm font-semibold text-on-primary hover:bg-primary-hover"
          >
            Zoeken
          </button>
        </form>
      ) : null}
    </div>
  )
}
