'use client'

import { THEME_KEY } from '@/config/boot-script'
import { Icon } from '@/components/ui/Icon'
import { setHtmlAttribute, useHtmlAttribute } from '@/lib/html-attr-store'
import { cn } from '@/lib/cn'

export function ThemeToggle({ className }: { className?: string }) {
  const theme = useHtmlAttribute('data-theme')
  const isLight = theme === 'light'
  return (
    <button
      type="button"
      onClick={() => setHtmlAttribute('data-theme', isLight ? 'dark' : 'light', THEME_KEY)}
      aria-pressed={isLight}
      title={isLight ? 'Switch to dark mode' : 'Switch to light mode'}
      className={cn(
        'inline-flex size-11 items-center justify-center rounded-xl text-fg-muted transition-colors hover:bg-fg/[0.06] hover:text-fg',
        className,
      )}
    >
      <Icon name={isLight ? 'sun' : 'moon'} />
      <span className="sr-only">Light mode</span>
    </button>
  )
}
