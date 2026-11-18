'use client'

import { useId, type ComponentProps, type ReactNode } from 'react'
import { useFormStatus } from 'react-dom'
import { PixelButton } from '@/components/retro/PixelButton'
import { cn } from '@/lib/cn'

import { inputCls } from './fieldStyles'

export { inputCls }

export function Field({
  label,
  error,
  hint,
  children,
  className,
}: {
  label: string
  error?: string
  hint?: string
  className?: string
  children: (props: {
    id: string
    'aria-invalid'?: boolean
    'aria-describedby'?: string
  }) => ReactNode
}) {
  const id = useId()
  const describedBy =
    [error && `${id}-error`, hint && `${id}-hint`].filter(Boolean).join(' ') || undefined
  return (
    <div className={cn('space-y-1.5', className)}>
      <label htmlFor={id} className="block text-sm font-medium text-fg">
        {label}
      </label>
      {children({ id, 'aria-invalid': error ? true : undefined, 'aria-describedby': describedBy })}
      {hint ? (
        <p id={`${id}-hint`} className="text-xs text-fg-muted">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={`${id}-error`} className="text-sm font-medium text-danger" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  )
}

export function TextField({
  label,
  error,
  hint,
  className,
  ...input
}: { label: string; error?: string; hint?: string; className?: string } & ComponentProps<'input'>) {
  return (
    <Field label={label} error={error} hint={hint} className={className}>
      {(a11y) => <input {...a11y} {...input} className={inputCls} />}
    </Field>
  )
}

export function Check({ label, ...input }: { label: ReactNode } & ComponentProps<'input'>) {
  return (
    <label className="flex min-h-11 cursor-pointer items-center gap-2 text-sm">
      <input type="checkbox" {...input} className="size-5 rounded" />
      {label}
    </label>
  )
}

export function SubmitButton({
  children,
  pendingLabel = 'SAVING…',
  pending: pendingProp,
  ...props
}: {
  children: ReactNode
  pendingLabel?: string
  pending?: boolean
  variant?: 'primary' | 'secondary' | 'ghost' | 'screen'
  size?: 'sm' | 'md' | 'lg'
  className?: string
}) {
  const status = useFormStatus()
  const pending = pendingProp ?? status.pending
  return (
    <PixelButton type="submit" disabled={pending} aria-disabled={pending} {...props}>
      {pending ? pendingLabel : children}
    </PixelButton>
  )
}

export function FormMessage({ ok, message }: { ok?: boolean; message?: string }) {
  if (!message) return null
  return (
    <p
      role={ok ? 'status' : 'alert'}
      className={cn(
        'flex animate-pixel-in items-center gap-2 rounded-xl border px-3.5 py-2.5 text-sm font-medium',
        ok
          ? 'border-success/30 bg-success/10 text-success'
          : 'border-danger/30 bg-danger/10 text-danger',
      )}
    >
      {message}
    </p>
  )
}
