'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useId, useState } from 'react'

import { PathwayJourney } from '@/components/home/pathway-journey'
import { ShiftName } from '@/components/home/shift-name'
import { currentCampaign, weeklyPractice } from '@/content/discipleshift'
import type { SabbathMorning } from '@/lib/sabbath-calendar'

/**
 * Pathway, chapter four: what is happening now, the quarter's series.
 *
 * The series name and title, then its thirteen Sabbaths as a deck of cards in
 * depth (see PathwayJourney), then the Tuesday practice, which opens one word at a time.
 *
 * `sabbath` is the coming Sabbath, worked out on the server (the page is cached for
 * a minute, so "this Sabbath" is never a stale guess in the browser).
 */
export function PathwayNow({
  sabbath,
  morning,
  siteUrl,
}: {
  sabbath: string
  morning: SabbathMorning
  siteUrl: string
}) {
  const base = useId()
  const [open, setOpen] = useState(0)

  return (
    <section aria-labelledby="pw-now" className="pw-now">
      <div className="pw-wrap pw-now-head">
        <div>
          <p className="pw-now-season">Happening now, {currentCampaign.season}</p>
          <ShiftName display className="pw-now-shift" shift={currentCampaign.shift} tone="navy" />
          <h2 className="pw-h2 pw-on-navy" id="pw-now">
            {currentCampaign.title}
          </h2>
        </div>
        <div className="pw-now-intro">
          <p className="pw-now-summary">{currentCampaign.summary}</p>
          <Link className="pw-button pw-button-red" href={currentCampaign.action.href}>
            {currentCampaign.action.label}
          </Link>
        </div>
      </div>

      <PathwayJourney morning={morning} sabbath={sabbath} siteUrl={siteUrl} />

      <div className="pw-wrap pw-practice">
        <div>
          <h3 className="pw-practice-title">A practice for every Tuesday</h3>
          <p className="pw-practice-lede">
            One passage a week, and three things to do with it. Take it on your own, or with your
            Care Group.
          </p>
        </div>
        <ul className="pw-practice-row">
          {weeklyPractice.map((step, index) => {
            const isOpen = open === index
            return (
              <li key={step.word} className="pw-practice-item" data-open={isOpen ? '' : undefined}>
                <button
                  aria-controls={`${base}-practice-${index}`}
                  aria-expanded={isOpen}
                  className="pw-practice-toggle"
                  onClick={() => setOpen(index)}
                  onPointerEnter={(event) => {
                    if (event.pointerType === 'mouse') setOpen(index)
                  }}
                  type="button"
                >
                  <span className="pw-practice-art">
                    <Image alt="" fill sizes="8rem" src={step.art} unoptimized />
                  </span>
                  <span className="pw-practice-word">{step.word}</span>
                </button>
                <div
                  aria-hidden={!isOpen}
                  className="pw-practice-more"
                  id={`${base}-practice-${index}`}
                >
                  <p className="pw-practice-line">{step.line}</p>
                </div>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
