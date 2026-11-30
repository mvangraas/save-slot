import type { Metadata, Viewport } from 'next'
import { Inter, JetBrains_Mono, Press_Start_2P, Space_Grotesk } from 'next/font/google'
import { AppShell } from '@/components/layout/AppShell'
import { bootScript } from '@/config/boot-script'
import { site } from '@/config/site'
import { siteUrl } from '@/lib/site-url'
import './globals.css'

const pressStart = Press_Start_2P({
  weight: '400',
  subsets: ['latin'],
  variable: '--font-press-start',
})
const grotesk = Space_Grotesk({
  weight: ['500', '600', '700'],
  subsets: ['latin'],
  variable: '--font-grotesk',
})
const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
})
const jetbrains = JetBrains_Mono({
  weight: ['400', '500'],
  subsets: ['latin'],
  variable: '--font-jetbrains',
})

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: { default: `${site.name} — ${site.tagline}`, template: `%s · ${site.name}` },
  description: site.description,
  applicationName: site.name,
}

export const viewport: Viewport = {
  themeColor: '#07070c',
}

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html
      lang="nl"
      data-theme="dark"
      data-effects="full"
      data-sound="off"
      suppressHydrationWarning
      className={`${pressStart.variable} ${grotesk.variable} ${inter.variable} ${jetbrains.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: bootScript }} />
      </head>
      <body className="flex min-h-full flex-col">
        <AppShell>{children}</AppShell>
      </body>
    </html>
  )
}
