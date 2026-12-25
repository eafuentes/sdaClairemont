'use client'

import { m, useMotionValueEvent, useReducedMotion, useScroll, useTransform } from 'motion/react'
import Image from 'next/image'
import Link from 'next/link'
import { useEffect, useRef } from 'react'

import type { SiteSettings } from '@/types/content'

const PHOTO = {
  src: '/images/church-exterior-golden-hour.png',
  alt: 'The San Diego Clairemont Seventh-day Adventist church at sunset, its low tiled roof and stucco walls warm in the last light.',
}

const HEADLINE = ['Find your next step', 'with Jesus.'] as const

/**
 * Pathway, chapter one: the church film, then the page.
 *
 * It opens the way Current does, full-screen on the church at golden hour. The film
 * arrives from a smaller frame (CSS, so it costs no script before paint), and keeps a
 * slow push-in that loops without a seam. Scrolling reverses the opening: the film
 * draws back into a framed photograph with white around it, the way Paper sets its
 * pictures, and the header firms up to white as it does.
 *
 * `--pw-lock` (0 over the film, 1 once it has settled) drives the header. It is a
 * separate property from Current's `--hero-lock` because both heroes stay mounted
 * while the review switch is on the page.
 */
export function PathwayHero({ settings }: { settings: SiteSettings }) {
  const sectionRef = useRef<HTMLElement>(null)
  const reduced = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['start start', 'end end'] })

  const settle = useTransform(scrollYProgress, [0, 0.85], [0, 1], { clamp: true })
  const clipPath = useTransform(
    settle,
    (t) =>
      `inset(calc(${t} * (5rem + 3svh)) calc(${t} * 4vw) calc(${t} * 4svh) calc(${t} * 4vw) round calc(${t} * 6px))`,
  )
  const lock = useTransform(scrollYProgress, [0.3, 0.75], [0, 1], { clamp: true })

  useMotionValueEvent(lock, 'change', (value) => {
    document.documentElement.style.setProperty('--pw-lock', value.toFixed(3))
  })

  useEffect(() => {
    const root = document.documentElement
    root.style.setProperty('--pw-lock', reduced ? '1' : '0')
    return () => {
      root.style.removeProperty('--pw-lock')
    }
  }, [reduced])

  const times = settings.serviceTimes.filter((service) => service.isPrimary)
  const shown = times.length > 0 ? times : settings.serviceTimes

  return (
    <section ref={sectionRef} aria-labelledby="pathway-headline" className="pw-hero">
      <div className="pw-hero-stage">
        <m.div className="pw-film" data-motion style={{ clipPath }}>
          <div aria-hidden="true" className="pw-film-open">
            <div className="pw-film-push">
              <Image alt="" className="object-cover" fill priority sizes="100vw" src={PHOTO.src} />
              {/* Rendered either way so server and browser agree; CSS hides it for reduced motion. */}
              <video autoPlay loop muted playsInline poster={PHOTO.src} preload="metadata">
                <source src="/video/AnimateChurchVideo.mp4" type="video/mp4" />
              </video>
            </div>
          </div>
          <span className="sr-only">{PHOTO.alt}</span>
          <div aria-hidden="true" className="pw-film-scrim" />

          <div className="pw-hero-words">
            <p className="pw-hero-welcome">Welcome to Clairemont</p>
            <h1 aria-label={HEADLINE.join(' ')} className="pw-hero-title" id="pathway-headline">
              {HEADLINE.map((line, index) => (
                <span key={line} aria-hidden="true" className="pw-hero-line">
                  <span style={{ animationDelay: `${0.35 + index * 0.12}s` }}>{line}</span>
                </span>
              ))}
            </h1>

            <div className="pw-hero-foot">
              <div className="pw-hero-actions">
                <Link className="pw-button pw-button-red" href="/visit">
                  Plan a Visit
                </Link>
                <Link className="pw-button pw-button-light" href="/ministries/care-group">
                  Get Connected
                </Link>
              </div>
              <dl className="pw-hero-times">
                {shown.map((service) => (
                  <div key={service.label}>
                    <dt>{service.label}</dt>
                    <dd className="tabular">{service.startTime}</dd>
                  </div>
                ))}
                <div>
                  <dt>Every Saturday</dt>
                  <dd>
                    <a href={settings.address.mapUrl} rel="noreferrer noopener" target="_blank">
                      {settings.address.street}, {settings.address.city}
                      <span className="sr-only"> (opens a map in a new tab)</span>
                    </a>
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </m.div>
      </div>
    </section>
  )
}
