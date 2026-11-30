import Link from 'next/link'
import type { ComponentProps, ReactNode } from 'react'
import { cn } from '@/lib/cn'

/** `screen` = for use on top of a green LcdPanel. */
type Variant = 'primary' | 'secondary' | 'ghost' | 'screen'
type Size = 'sm' | 'md' | 'lg'

const base =
  'relative inline-flex items-center justify-center gap-2 rounded-full font-display font-semibold tracking-tight select-none ' +
  'transition-[transform,box-shadow,background-color,border-color,filter] duration-200 ease-out ' +
  'hover:-translate-y-px active:translate-y-0 active:scale-[0.98] ' +
  'disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50'

const variants: Record<Variant, string> = {
  // All gradient stops keep white text above 4.5:1.
  primary:
    'bg-primary text-white ' +
    'shadow-[inset_0_1px_0_rgb(255_255_255/0.22),0_10px_30px_-10px_rgb(120_0_255/0.75)] ' +
    'hover:bg-primary-hover hover:shadow-[inset_0_1px_0_rgb(255_255_255/0.22),0_14px_40px_-8px_rgb(120_0_255/0.9)]',
  secondary:
    'border border-fg/25 bg-transparent text-fg ' +
    'hover:border-primary-soft hover:bg-fg/[0.04] hover:shadow-[0_10px_30px_-14px_rgb(120_0_255/0.7)]',
  ghost: 'bg-transparent text-fg hover:bg-fg/[0.06] hover:translate-y-0',
  screen:
    'bg-lcd-900 text-lcd-200 shadow-[0_8px_24px_-10px_rgb(163_230_53/0.55)] hover:brightness-110',
}

const sizes: Record<Size, string> = {
  sm: 'min-h-9 px-3.5 text-sm whitespace-nowrap',
  md: 'min-h-11 px-5 text-sm',
  lg: 'min-h-12 px-6 text-base',
}

type CommonProps = {
  variant?: Variant
  size?: Size
  className?: string
  children: ReactNode
}

type ButtonProps = CommonProps &
  Omit<ComponentProps<'button'>, 'className' | 'children'> & { href?: undefined }
type LinkProps = CommonProps &
  Omit<ComponentProps<typeof Link>, 'className' | 'children'> & { href: string }

export function pixelButtonClasses(
  variant: Variant = 'primary',
  size: Size = 'md',
  className?: string,
) {
  let look = variants[variant]
  // A solid bg-* override (e.g. a red "danger" button) must also drop the gradient image.
  if (className?.split(/\s+/).some((t) => /^bg-(?!linear|radial|conic|clip|fixed)/.test(t))) {
    look = look.replace(/bg-linear-\S+|from-\S+|via-\S+|to-\S+/g, '')
  }
  return cn(base, look, sizes[size], className)
}

/** The site button: gradient primary, glass secondary. Renders a Next.js Link when `href` is given. */
export function PixelButton(props: ButtonProps | LinkProps) {
  if (typeof props.href === 'string') {
    const { variant, size, className, children, ...rest } = props as LinkProps
    return (
      <Link className={pixelButtonClasses(variant, size, className)} {...rest}>
        {children}
      </Link>
    )
  }
  const { variant, size, className, children, type = 'button', ...rest } = props as ButtonProps
  return (
    <button type={type} className={pixelButtonClasses(variant, size, className)} {...rest}>
      {children}
    </button>
  )
}
