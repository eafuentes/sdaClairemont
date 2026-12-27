import Image from 'next/image'
import Link from 'next/link'

import { PathwayHero } from '@/components/home/pathway-hero'
import { PathwayNow } from '@/components/home/pathway-now'
import { PathwaySteps } from '@/components/home/pathway-steps'
import { PathwayValues } from '@/components/home/pathway-values'
import { campaignWeekFor, currentCampaign } from '@/content/discipleshift'
import { getUpcomingSabbath } from '@/lib/sabbath'
import type { HomePageBundle } from '@/sanity/lib/load'

/**
 * Pathway: the homepage built on the pastors' DiscipleSHIFT brief.
 *
 * The content order is the brief's (welcome, who we are, find your next step, what is
 * happening now, come and visit) and so are the colours, the Arial type and the
 * artwork, used as supplied. Two things come from the review: Current's church film
 * as the opening, and Paper's white page with hairlines and framed photographs
 * for everything after it.
 *
 * The hero, the values, the stage wheel and the series road run in the browser; the
 * rest renders on the server, including which Acts passage is "this Sabbath".
 */
export function PathwayHome({ page }: { page: HomePageBundle }) {
  const { settings } = page
  const times = settings.serviceTimes.filter((service) => service.isPrimary)
  const shown = times.length > 0 ? times : settings.serviceTimes
  const thisWeek = campaignWeekFor(getUpcomingSabbath())

  return (
    <div className="home-pathway">
      <PathwayHero settings={settings} />

      <section aria-labelledby="pw-who" className="pw-who">
        <div className="pw-wrap pw-who-grid">
          <div>
            <h2 className="pw-h2" id="pw-who">
              A church centered on Christ and His Kingdom.
            </h2>
          </div>
          <div>
            <p className="pw-lede">
              We exist for the Kingdom of God: loving God, loving others, making disciples, and
              preparing the world for Christ&rsquo;s coming.
            </p>
            <Link className="pw-text-link" href="/about">
              More about who we are
            </Link>
          </div>
        </div>

        <div className="pw-wrap">
          <PathwayValues />
        </div>
      </section>

      <PathwaySteps />

      <PathwayNow
        current={thisWeek ? currentCampaign.weeks.indexOf(thisWeek.week) : null}
        upcoming={thisWeek?.upcoming ?? false}
      />

      <section aria-labelledby="pw-visit" className="pw-visit">
        <div className="pw-wrap pw-visit-grid">
          <div>
            <h2 className="pw-h2" id="pw-visit">
              Come worship with us
            </h2>
            <p className="pw-lede">
              Every Saturday at {settings.address.street} in {settings.address.city}. Come early for
              Sabbath School, or join us for worship.
            </p>
            <dl className="pw-visit-times">
              {shown.map((service) => (
                <div key={service.label}>
                  <dt>{service.label}</dt>
                  <dd className="tabular">{service.startTime}</dd>
                </div>
              ))}
            </dl>
            <div className="pw-visit-actions">
              <a
                className="pw-button pw-button-red"
                href={settings.address.mapUrl}
                rel="noreferrer noopener"
                target="_blank"
              >
                Get directions<span className="sr-only"> (opens a map in a new tab)</span>
              </a>
              <Link className="pw-button pw-button-outline" href="/visit">
                What to expect
              </Link>
            </div>
            <p className="pw-visit-contact">
              Questions before you come? Call{' '}
              <a href={`tel:${settings.phone.replace(/[^\d+]/g, '')}`}>{settings.phone}</a> or write
              to <a href={`mailto:${settings.email}`}>{settings.email}</a>.
            </p>
          </div>
          <figure className="pw-visit-photo">
            <Image
              alt="The Clairemont church at sunset, its low tiled roof warm in the last light, with steps rising from the sidewalk."
              className="object-cover"
              fill
              sizes="(min-width: 1024px) 44vw, 100vw"
              src="/images/church-exterior-golden-hour.png"
            />
          </figure>
        </div>
      </section>
    </div>
  )
}
