import { currentCampaign } from '@/content/discipleshift'
import { appEnv } from '@/env'
import { type SeriesEntry, sabbathCalendar, sabbathMorning } from '@/lib/sabbath-calendar'
import { getSiteSettings } from '@/sanity/lib/load'

/**
 * The quarter's Sabbaths as calendar files: `/calendar/2027-01-16.ics` for one, and
 * `/calendar/series.ics` for all of them. Service times and the address come from
 * the site settings, so a change in the CMS reaches the files within the hour.
 */
export const revalidate = 3600
export const dynamicParams = false

const WEEKS = currentCampaign.weeks
const SERIES_FILE = 'series.ics'

export function generateStaticParams() {
  return [...WEEKS.map((week) => ({ file: `${week.date}.ics` })), { file: SERIES_FILE }]
}

export async function GET(_request: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params
  const entries: SeriesEntry[] = WEEKS.map((week, index) => ({
    week,
    number: index + 1,
    of: WEEKS.length,
    series: currentCampaign.title,
  })).filter((entry) => file === SERIES_FILE || file === `${entry.week.date}.ics`)

  if (entries.length === 0) return new Response('Not found', { status: 404 })

  const settings = await getSiteSettings()
  const origin = appEnv().NEXT_PUBLIC_SITE_URL
  const body = sabbathCalendar({
    entries,
    morning: sabbathMorning(settings),
    url: origin,
    // The church's own domain, so an entry keeps its identity whichever site served it.
    host: settings.email.split('@')[1] ?? new URL(origin).hostname,
    name: `${currentCampaign.title}, ${settings.shortName}`,
  })

  return new Response(body, {
    headers: {
      'Content-Type': 'text/calendar; charset=utf-8',
      'Content-Disposition': `inline; filename="${file === SERIES_FILE ? 'a-life-of-victory' : `sabbath-${file.slice(0, -4)}`}.ics"`,
    },
  })
}
