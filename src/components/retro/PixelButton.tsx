import Link from 'next/link'
import type { ComponentProps, ReactNode } from 'react'
import { cn } from '@/lib/cn'

/** `screen` = for use on top of a green LcdPanel. */
type Variant = 'primary' | 'secondary' | 'ghost' | 'screen' | 'cta' | 'dark'
type Size = 'sm' | 'md' | 'lg'

const base =
  'relative inline-flex items-center justify-center gap-2 rounded-xl font-display font-semibold tracking-tight select-none ' +
  'transition-[transform,box-shadow,background-color,border-color,filter] duration-200 ease-out ' +
  'hover:-translate-y-px active:translate-y-0 active:scale-[0.98] ' +
  'disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50'

const variants: Record<Variant, string> = {
  // Teal with dark text (contrast well above 4.5:1).
  primary:
    'bg-primary text-on-primary shadow-[0_10px_30px_-14px_rgb(46_230_198/0.7)] ' +
    'hover:bg-primary-hover hover:shadow-[0_14px_36px_-12px_rgb(46_230_198/0.85)]',
  secondary:
    'border border-fg/25 bg-transparent text-fg ' + 'hover:border-primary hover:bg-fg/[0.04]',
  cta: 'bg-cta text-on-cta shadow-[0_10px_30px_-14px_rgb(255_138_61/0.8)] hover:bg-cta-hover',
  dark: 'bg-[#07121a] text-white hover:bg-black',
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
