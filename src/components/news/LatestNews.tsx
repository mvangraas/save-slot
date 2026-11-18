import { SectionHeader } from '@/components/ui/SectionHeader'
import { getLatestNews } from '@/lib/news'
import { NewsList } from './NewsList'

/** Homepage strip. Renders nothing when there is no Game Boy news to report. */
export async function LatestNews() {
  const items = await getLatestNews(3)
  if (items.length === 0) return null
  return (
    <section aria-labelledby="news-title" className="reveal">
      <SectionHeader
        id="news-title"
        eyebrow="Updates"
        title="Latest news"
        link={{ href: '/news', label: 'All news' }}
      />
      <NewsList items={items} compact />
    </section>
  )
}
