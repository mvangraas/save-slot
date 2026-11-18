import type { ReactNode } from 'react'
import { LcdPanel } from './LcdPanel'

type Props = {
  title?: string
  message?: ReactNode
  /** Usually a retry button or a link home, styled as the "CONTINUE?" choice. */
  action?: ReactNode
  className?: string
}

export function ErrorState({ title = 'GAME OVER', message, action, className }: Props) {
  return (
    <LcdPanel
      className={className}
      screenClassName="text-center"
      as="section"
      aria-labelledby="error-title"
    >
      <h1 id="error-title" className="font-heading text-2xl leading-tight sm:text-4xl">
        {title}
      </h1>
      {message ? <div className="mx-auto mt-4 max-w-prose text-sm">{message}</div> : null}
      {action ? (
        <div className="mt-6 flex flex-col items-center gap-3">
          <p className="font-heading text-xs leading-tight">CONTINUE?</p>
          {action}
        </div>
      ) : null}
    </LcdPanel>
  )
}
