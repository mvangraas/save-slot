import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { contrastRatio } from './contrast'

// Read the raw palette (the first @theme block) straight from globals.css so this test can't
// drift from the real tokens. Theme and tone remaps are listed as literal hex below.
const css = readFileSync(join(__dirname, '../app/globals.css'), 'utf8')
const themeBlock = css.slice(css.indexOf('@theme {'), css.indexOf('@keyframes'))
const palette = Object.fromEntries(
  [...themeBlock.matchAll(/--color-([\w-]+):\s*(#[0-9a-f]{6})\s*;/gi)].map((m) => [m[1], m[2]]),
)
const c = (name: string) => {
  const hex = palette[name] ?? (name.startsWith('#') ? name : undefined)
  if (!hex) throw new Error(`Unknown token ${name}`)
  return hex
}

/** Every text/background pair used in the UI. [label, foreground, background] */
const textPairs: [string, string, string][] = [
  // LCD screens (remapped inside [data-tone])
  ['GB screen text', '#e4f8c8', '#0a130c'],
  ['GB screen accent', '#a3e635', '#0a130c'],
  ['GB screen button', '#0a130c', '#e4f8c8'],
  ['GBC screen text', '#efe7ff', '#120b20'],
  // dark theme
  ['Dark body', '#ededf3', 'shell-950'],
  ['Dark body on surface', '#ededf3', 'shell-900'],
  ['Dark body on surface-2', '#ededf3', 'shell-800'],
  ['Dark muted', 'shell-300', 'shell-950'],
  ['Dark muted on surface', 'shell-300', 'shell-900'],
  ['Dark muted on surface-2', 'shell-300', 'shell-800'],
  ['Dark GB accent text', '#a3e635', 'shell-900'],
  ['Dark GBC accent text', 'neon-violet-soft', 'shell-900'],
  ['Dark cyan accent text', 'lcd-200', 'shell-900'],
  ['Dark active fill', 'lcd-900', 'lcd-200'],
  ['Dark error text', '#fda4af', 'shell-900'],
  ['Dark success text', '#86efac', 'shell-900'],
  // brand palette: navy background, teal primary, orange call-to-action
  ['Body on background', '#f2f6f7', '#07121a'],
  ['Muted on background', '#9db0b9', '#07121a'],
  ['Muted on card', '#9db0b9', '#0b1c26'],
  ['Dark text on teal button', 'on-primary', 'primary'],
  ['Dark text on teal hover', 'on-primary', 'primary-hover'],
  ['Teal text on card', 'primary', '#0b1c26'],
  ['Teal icon on icon tile', 'primary', '#123f4a'],
  ['Dark text on orange', 'on-cta', 'cta'],
  ['Orange text on card', 'cta', '#0b1c26'],
  ['Cream wordmark on background', 'cream', '#07121a'],
  ['White on dark banner button', '#ffffff', '#07121a'],
  ['Light theme: white on teal', '#ffffff', '#0b7a67'],
  ['Light theme: teal text on white', '#0b7a67', '#ffffff'],
  // gradient buttons and active pills: every stop
  ['Gradient stop violet', '#ffffff', '#7c3aed'],
  ['Gradient stop indigo', '#ffffff', '#4f46e5'],
  ['Gradient stop blue', '#ffffff', '#2563eb'],
  // light theme
  ['Light body', 'ink', '#ffffff'],
  ['Light body on bg', 'ink', '#f5f5f9'],
  ['Light muted on surface', '#4a4a5c', '#ffffff'],
  ['Light muted on bg', '#4a4a5c', '#f5f5f9'],
  ['Light muted on surface-2', '#4a4a5c', '#ececf3'],
  ['Light GB accent text', '#3f6212', '#ffffff'],
  ['Light GBC accent text', '#6d28d9', '#ffffff'],
  ['Light cyan accent text', '#0e7490', '#ffffff'],
  ['Light active fill', '#ffffff', '#0e7490'],
  ['Light error text', '#be123c', '#ffffff'],
  // stickers and badges
  ['Violet sticker', 'ink', 'sticker'],
  ['Red sticker', '#ffffff', 'sticker-red'],
  ['Rumble sticker', 'sticker', 'shell-800'],
  ['Label sticker', 'ink', 'paper'],
  ['Grey cart text', 'ink', 'cart-grey'],
  ['Black cart text', '#ececea', 'cart-black'],
  ['GB cart label', '#1a2e05', '#a3e635'],
  ['GB badge', '#bef264', '#1a2e05'],
  ['GBC badge', '#ddd6fe', '#2e1065'],
]

describe('colour contrast (WCAG AA, 4.5:1 for text)', () => {
  it.each(textPairs)('%s', (_label, fg, bg) => {
    expect(contrastRatio(c(fg), c(bg))).toBeGreaterThanOrEqual(4.5)
  })

  it('computes known ratios', () => {
    expect(contrastRatio('#000000', '#ffffff')).toBeCloseTo(21, 1)
    expect(contrastRatio('#777777', '#777777')).toBeCloseTo(1, 5)
  })
})
