import { siteConfig } from '@/config/site'
import type { CampaignWeek } from '@/content/discipleshift'
import type { SiteSettings } from '@/types/content'

/**
 * Calendar entries for the quarter's Sabbaths: an .ics file (Apple Calendar, Outlook
 * and most phones) and a Google Calendar link, built from the same words.
 *
 * Nothing here runs a reminder service. The reminders travel inside the .ics file,
 * so the visitor's own calendar keeps them: one the evening before, to read the
 * passage, and one an hour before Sabbath School. Google's link cannot carry
 * reminders, so Google uses the visitor's own default.
 */

/** What a calendar entry needs to know about the church, worked out on the server. */
export interface SabbathMorning {
  /** Local times as `HHMMSS`. */
  start: string
  end: string
  /** "Sabbath School 9:30 AM, Divine Worship 10:45 AM" */
  schedule: string
  location: string
}

/** Minutes after midnight for "9:30 AM", or null if it cannot be read. */
function minutesOf(time: string) {
  const match = /^(\d{1,2}):(\d{2})\s*([AP])M$/i.exec(time.trim())
  if (!match) return null
  const [, hours = '0', minutes = '0', half = 'A'] = match
  return ((Number(hours) % 12) + (half.toUpperCase() === 'P' ? 12 : 0)) * 60 + Number(minutes)
}

const stamp = (minutes: number) =>
  `${String(Math.floor(minutes / 60)).padStart(2, '0')}${String(minutes % 60).padStart(2, '0')}00`

/**
 * The Sabbath morning as the church publishes it: from the first Saturday service to
 * an hour and a half after the last one begins (the main service has no set end).
 */
export function sabbathMorning(settings: SiteSettings): SabbathMorning {
  const saturday = settings.serviceTimes.filter((service) => service.day === 'Saturday')
  const primary = saturday.filter((service) => service.isPrimary)
  const services = primary.length > 0 ? primary : saturday
  const starts = services.map((service) => minutesOf(service.startTime)).filter((m) => m !== null)
  const ends = services
    .map((service) => (service.endTime ? minutesOf(service.endTime) : null))
    .filter((m) => m !== null)
  const start = starts.length > 0 ? Math.min(...starts) : 9 * 60 + 30
  const end = Math.max(start + 120, ...ends, ...starts.map((m) => m + 90))
  const { street, city, state, postalCode } = settings.address

  return {
    start: stamp(start),
    end: stamp(end),
    schedule: services.map((service) => `${service.label} ${service.startTime}`).join(', '),
    location: `${settings.shortName}, ${street}, ${city}, ${state} ${postalCode}`,
  }
}

export interface SeriesEntry {
  week: CampaignWeek
  /** Which Sabbath of the series, counted from 1. */
  number: number
  of: number
  series: string
}

export function entryTitle(entry: SeriesEntry) {
  return `Sabbath at Clairemont: ${entry.week.place}`
}

export function entryDetails(entry: SeriesEntry, morning: SabbathMorning, url: string) {
  return [
    `${entry.series}, Sabbath ${entry.number} of ${entry.of}.`,
    `${entry.week.passage}: ${entry.week.focus}.`,
    '',
    `${morning.schedule}.`,
    'Read the passage before you come.',
    '',
    url,
  ].join('\n')
}

/** `2027-01-16` and `093000` as `20270116T093000`. */
const local = (date: string, time: string) => `${date.replaceAll('-', '')}T${time}`

/** A Google Calendar link that opens the entry ready to save. */
export function googleCalendarUrl(entry: SeriesEntry, morning: SabbathMorning, url: string) {
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: entryTitle(entry),
    dates: `${local(entry.week.date, morning.start)}/${local(entry.week.date, morning.end)}`,
    ctz: siteConfig.timeZone,
    details: entryDetails(entry, morning, url),
    location: morning.location,
  })
  return `https://calendar.google.com/calendar/render?${params.toString()}`
}

/** iCalendar text: backslashes, commas, semicolons and line breaks escaped. */
function text(value: string) {
  return value.replace(/[\\,;]/g, (c) => `\\${c}`).replace(/\r?\n/g, '\\n')
}

/** iCalendar lines may be at most 75 bytes; longer ones continue after a space. */
function fold(line: string) {
  const encoder = new TextEncoder()
  const parts: string[] = []
  let current = ''
  for (const char of line) {
    const limit = parts.length === 0 ? 75 : 74
    if (encoder.encode(current + char).length > limit) {
      parts.push(current)
      current = char
    } else {
      current += char
    }
  }
  parts.push(current)
  return parts.join('\r\n ')
}

/** The church's time zone, so every calendar puts the service at the same hour. */
const LOS_ANGELES = [
  'BEGIN:VTIMEZONE',
  'TZID:America/Los_Angeles',
  'BEGIN:DAYLIGHT',
  'TZOFFSETFROM:-0800',
  'TZOFFSETTO:-0700',
  'TZNAME:PDT',
  'DTSTART:19700308T020000',
  'RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=2SU',
  'END:DAYLIGHT',
  'BEGIN:STANDARD',
  'TZOFFSETFROM:-0700',
  'TZOFFSETTO:-0800',
  'TZNAME:PST',
  'DTSTART:19701101T020000',
  'RRULE:FREQ=YEARLY;BYMONTH=11;BYDAY=1SU',
  'END:STANDARD',
  'END:VTIMEZONE',
]

/**
 * An .ics file holding one Sabbath or the whole series. Each entry reminds twice: at
 * six the evening before (when the Sabbath begins, a good hour to read the passage)
 * and an hour before Sabbath School.
 */
export function sabbathCalendar({
  entries,
  morning,
  url,
  host,
  name,
}: {
  entries: readonly SeriesEntry[]
  morning: SabbathMorning
  url: string
  host: string
  name: string
}) {
  const startMinutes = Number(morning.start.slice(0, 2)) * 60 + Number(morning.start.slice(2, 4))
  // From six the evening before to the start: the rest of Friday, then the morning.
  const eveningBefore = 6 * 60 + startMinutes
  const dtstamp = `${new Date().toISOString().replace(/[-:]/g, '').slice(0, 15)}Z`
  const tz = siteConfig.timeZone

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Clairemont SDA Church//Sabbath series//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    `X-WR-CALNAME:${text(name)}`,
    `X-WR-TIMEZONE:${tz}`,
    ...LOS_ANGELES,
    ...entries.flatMap((entry) => [
      'BEGIN:VEVENT',
      `UID:${entry.week.date}-sabbath@${host}`,
      `DTSTAMP:${dtstamp}`,
      `DTSTART;TZID=${tz}:${local(entry.week.date, morning.start)}`,
      `DTEND;TZID=${tz}:${local(entry.week.date, morning.end)}`,
      `SUMMARY:${text(entryTitle(entry))}`,
      `DESCRIPTION:${text(entryDetails(entry, morning, url))}`,
      `LOCATION:${text(morning.location)}`,
      `URL:${url}`,
      'BEGIN:VALARM',
      'ACTION:DISPLAY',
      `DESCRIPTION:${text(`Tomorrow at church: ${entry.week.passage}`)}`,
      `TRIGGER:-PT${Math.floor(eveningBefore / 60)}H${eveningBefore % 60}M`,
      'END:VALARM',
      'BEGIN:VALARM',
      'ACTION:DISPLAY',
      `DESCRIPTION:${text('Sabbath School begins in an hour')}`,
      'TRIGGER:-PT1H',
      'END:VALARM',
      'END:VEVENT',
    ]),
    'END:VCALENDAR',
  ]

  return `${lines.map(fold).join('\r\n')}\r\n`
}
