import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Suspense } from 'react'
import { GameGrid } from '@/components/catalog/GameGrid'
import { GameCollectionSections, GamePanel } from '@/components/game/GamePanel'
import { CartridgeCard } from '@/components/retro/CartridgeCard'
import { ManualSection } from '@/components/retro/ManualSection'
import { PlatformBadge } from '@/components/retro/PlatformBadge'
import { RegionTag } from '@/components/retro/RegionTag'
import { Sticker } from '@/components/retro/Sticker'
import { getGame, getPriceIndex, listGameSlugs, searchGames } from '@/lib/catalog'
import { formatEuro } from '@/lib/format'
import { PAGE_SIZE } from '@/lib/catalog/params'
import { formatReleaseDate } from '@/lib/catalog/text'
import { featureLabel, type GameDetail, type PriceIndex } from '@/lib/catalog/types'
import { compatLabel } from '@/lib/types'

export async function generateStaticParams() {
  const slugs = await listGameSlugs()
  return slugs.map((slug) => ({ slug }))
}

export async function generateMetadata({ params }: PageProps<'/games/[slug]'>): Promise<Metadata> {
  const { slug } = await params
  const game = await getGame(slug)
  if (!game) return { title: 'Game not found' }
  return {
    title: game.title,
    description:
      game.description ??
      `${game.title} for ${compatLabel[game.compat]}${game.firstReleaseYear ? ` (${game.firstReleaseYear})` : ''}.`,
  }
}

export default async function GamePage({ params }: PageProps<'/games/[slug]'>) {
  const { slug } = await params
  const game = await getGame(slug)
  if (!game) notFound()
  const prices = await getPriceIndex()

  const related = game.series
    ? (
        await searchGames({
          filters: { series: game.series.slug },
          sort: 'year_asc',
          page: 1,
          pageSize: PAGE_SIZE,
        })
      ).items
        .filter((g) => g.slug !== game.slug)
        .slice(0, 5)
    : []

  return (
    <article className="space-y-8">
      <nav aria-label="Breadcrumb" className="text-sm text-fg-muted">
        <ol className="flex flex-wrap items-center gap-2">
          <li>
            <Link href="/games" className="hover:text-fg">
              Games
            </Link>
          </li>
          <li aria-hidden>/</li>
          <li>
            <Link href={`/${game.platform}`} className="hover:text-fg">
              {game.platform === 'gb' ? 'Game Boy' : 'Game Boy Color'}
            </Link>
          </li>
        </ol>
      </nav>

      <Header game={game} />

      <div className="grid gap-6 lg:grid-cols-2">
        <ManualSection number={1} title="Releases">
          <Releases game={game} />
        </ManualSection>

        <ManualSection number={2} title="Cartridge features">
          {game.features.length > 0 ? (
            <ul className="flex flex-wrap gap-2">
              {game.features.map((k) => (
                <li
                  key={k}
                  className="border-2 border-ink px-2 py-1 font-display text-xs uppercase"
                >
                  {featureLabel[k]}
                </li>
              ))}
            </ul>
          ) : (
            <p>No verified features recorded yet.</p>
          )}
          <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
            <dt className="font-display uppercase">Cartridge</dt>
            <dd>{compatLabel[game.compat]}</dd>
            {game.playersMax ? (
              <>
                <dt className="font-display uppercase">Players</dt>
                <dd>
                  {game.playersMin && game.playersMin !== game.playersMax
                    ? `${game.playersMin}–${game.playersMax}`
                    : game.playersMax}
                </dd>
              </>
            ) : null}
          </dl>
          <p className="mt-4 text-xs text-fg-muted">Only features we could verify are listed.</p>
        </ManualSection>

        <ManualSection
          number={3}
          title="Estimated collector value"
          className="lg:col-span-2"
          id="value"
        >
          <Value game={game} prices={prices} />
        </ManualSection>

        <ManualSection number={4} title="Box art & screenshots" className="lg:col-span-2">
          {game.media.length > 0 ? (
            <ul className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              {game.media.map((m) => (
                <li key={m.id}>
                  {/* eslint-disable-next-line @next/next/no-img-element -- external, licensed sources */}
                  <img
                    src={m.url}
                    alt={`${game.title} — ${m.kind.replace('_', ' ')}`}
                    className="pixelated w-full"
                  />
                  <p className="mt-1 text-xs text-fg-muted">
                    {m.attribution} · {m.license}
                  </p>
                </li>
              ))}
            </ul>
          ) : (
            <p>
              No licensed images yet. We only show box art and screenshots from sources that allow
              it, always with credit.
            </p>
          )}
        </ManualSection>

        <Suspense fallback={null}>
          <GameCollectionSections game={game} />
        </Suspense>
      </div>

      {related.length > 0 ? (
        <section aria-labelledby="related-title" className="space-y-4">
          <h2 id="related-title" className="font-heading text-lg leading-tight">
            MORE FROM {game.series!.name.toUpperCase()}
          </h2>
          <GameGrid items={related} />
        </section>
      ) : null}
    </article>
  )
}

function Header({ game }: { game: GameDetail }) {
  return (
    <header className="grid gap-6 sm:grid-cols-[auto_1fr] sm:items-start">
      <CartridgeCard
        title={game.title}
        compat={game.compat}
        year={game.firstReleaseYear}
        size="lg"
        className="mx-auto sm:mx-0"
      />
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <PlatformBadge platform={game.platform} size="md" />
          {game.regions.map((r) => (
            <RegionTag key={r} region={r} />
          ))}
          {game.features.includes('sgb_enhanced') ? <Sticker kind="sgb" /> : null}
          {game.features.includes('rumble') ? <Sticker kind="rumble" /> : null}
        </div>
        <h1 className="font-heading text-3xl leading-tight sm:text-4xl">{game.title}</h1>
        {game.description ? <p className="max-w-prose text-lg">{game.description}</p> : null}
        <dl className="grid max-w-xl grid-cols-[auto_1fr] gap-x-6 gap-y-1.5 text-sm">
          <dt className="font-display text-fg-muted uppercase">First release</dt>
          <dd className="font-mono">{game.firstReleaseYear ?? 'Unknown'}</dd>
          {game.developer ? (
            <>
              <dt className="font-display text-fg-muted uppercase">Developer</dt>
              <dd>
                <Link
                  href={`/games?developer=${game.developer.slug}`}
                  className="underline hover:no-underline"
                >
                  {game.developer.name}
                </Link>
              </dd>
            </>
          ) : null}
          <dt className="font-display text-fg-muted uppercase">Publisher</dt>
          <dd>
            {[
              ...new Map(
                game.releases.flatMap((r) =>
                  r.publisher ? [[r.publisher.slug, r.publisher]] : [],
                ),
              ).values(),
            ].map((p) => (
              <Link
                key={p.slug}
                href={`/games?publisher=${p.slug}`}
                className="mr-2 underline hover:no-underline"
              >
                {p.name}
              </Link>
            ))}
          </dd>
          {game.genres.length > 0 ? (
            <>
              <dt className="font-display text-fg-muted uppercase">Genre</dt>
              <dd>
                {game.genres.map((g) => (
                  <Link
                    key={g.slug}
                    href={`/games?genre=${g.slug}`}
                    className="mr-2 underline hover:no-underline"
                  >
                    {g.name}
                  </Link>
                ))}
              </dd>
            </>
          ) : null}
          {game.series ? (
            <>
              <dt className="font-display text-fg-muted uppercase">Series</dt>
              <dd>
                <Link
                  href={`/games?series=${game.series.slug}`}
                  className="underline hover:no-underline"
                >
                  {game.series.name}
                </Link>
              </dd>
            </>
          ) : null}
        </dl>

        <Suspense fallback={<div className="skeleton h-24 max-w-xl" />}>
          <GamePanel game={game} />
        </Suspense>
      </div>
    </header>
  )
}

function Releases({ game }: { game: GameDetail }) {
  return (
    <div className="overflow-x-auto" tabIndex={0} role="region" aria-label="Releases">
      <table className="w-full min-w-[22rem] border-collapse text-left text-sm">
        <caption className="sr-only">Releases of {game.title} per region</caption>
        <thead>
          <tr className="border-b border-line font-display text-xs uppercase">
            <th scope="col" className="py-1.5 pr-3">
              Region
            </th>
            <th scope="col" className="py-1.5 pr-3">
              Title
            </th>
            <th scope="col" className="py-1.5 pr-3">
              Released
            </th>
            <th scope="col" className="py-1.5 pr-3">
              Code
            </th>
            <th scope="col" className="py-1.5">
              Publisher
            </th>
          </tr>
        </thead>
        <tbody>
          {game.releases.map((r) => (
            <tr key={r.id} className="border-b border-line align-top last:border-0">
              <th scope="row" className="py-1.5 pr-3 font-normal">
                <RegionTag region={r.region} />
              </th>
              <td className="py-1.5 pr-3">{r.localTitle ?? game.title}</td>
              <td className="py-1.5 pr-3 font-mono">
                {formatReleaseDate(r.releaseDate, r.releaseDatePrecision)}
              </td>
              <td className="py-1.5 pr-3 font-mono">{r.productCode ?? '—'}</td>
              <td className="py-1.5">{r.publisher?.name ?? '—'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

const SOURCE_LABELS: Record<string, string> = {
  pricecharting: 'PriceCharting',
  manual: 'manual entry',
}
const sourceLabel = (s: string | undefined) => (s ? (SOURCE_LABELS[s] ?? s) : 'unknown')

function Value({ game, prices }: { game: GameDetail; prices: PriceIndex }) {
  const rows = game.releases.map((r) => ({ r, p: prices[r.id] }))
  const any = rows.some((x) => x.p)
  if (!any) return <p>No price data for this game yet.</p>
  const demo = rows.some((x) => x.p?.source === 'seed')
  const first = rows.find((x) => x.p)?.p
  const date = first?.observedAt.slice(0, 10)
  return (
    <div className="space-y-3">
      {demo ? (
        <p className="inline-block bg-sticker px-2 py-1 font-display text-xs text-ink uppercase">
          Demo prices — not real market data
        </p>
      ) : null}
      <div className="overflow-x-auto" tabIndex={0} role="region" aria-label="Estimated value">
        <table className="w-full min-w-[22rem] border-collapse text-left text-sm">
          <caption className="sr-only">Estimated value of {game.title} per release</caption>
          <thead>
            <tr className="border-b border-line font-display text-xs uppercase">
              <th scope="col" className="py-1.5 pr-3">
                Release
              </th>
              <th scope="col" className="py-1.5 pr-3">
                Loose
              </th>
              <th scope="col" className="py-1.5 pr-3">
                Complete in box
              </th>
              <th scope="col" className="py-1.5">
                New / sealed
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map(({ r, p }) => (
              <tr key={r.id} className="border-b border-line last:border-0">
                <th scope="row" className="py-1.5 pr-3 font-normal">
                  <RegionTag region={r.region} />
                </th>
                <td className="py-1.5 pr-3 font-mono">{formatEuro(p?.loose) ?? '—'}</td>
                <td className="py-1.5 pr-3 font-mono">{formatEuro(p?.cib) ?? '—'}</td>
                <td className="py-1.5 font-mono">{formatEuro(p?.new) ?? '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-xs text-fg-muted">
        Estimate — not a quote. Source: {demo ? 'demo data' : sourceLabel(first?.source)}, {date}.
        {first?.fx ? (
          <>
            {' '}
            Converted from {first.fx.from} at {first.fx.rate} for display.
          </>
        ) : null}
      </p>
    </div>
  )
}
