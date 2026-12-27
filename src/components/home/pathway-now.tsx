'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useEffect, useId, useRef, useState } from 'react'

import { ShiftName } from '@/components/home/shift-name'
import { currentCampaign, weeklyPractice } from '@/content/discipleshift'

const WEEKS = currentCampaign.weeks
/** Width of one Sabbath on the road, in the SVG's units. */
const STEP = 100
const ROAD_HEIGHT = 100

/** The road's height at Sabbath `index`: a long, easy wave, never the same twice. */
function roadY(index: number) {
  return 58 + 24 * Math.sin(index * 0.82 + 0.4)
}

/** One smooth path through every Sabbath, run on to both edges. */
const ROAD = (() => {
  const points = WEEKS.map((_, index) => [index * STEP + STEP / 2, roadY(index)] as const)
  const first = points[0]
  const last = points[points.length - 1]
  if (!first || !last) return ''
  let d = `M 0 ${first[1].toFixed(2)} L ${first[0]} ${first[1].toFixed(2)}`
  for (let index = 1; index < points.length; index++) {
    const [x0, y0] = points[index - 1] ?? first
    const [x1, y1] = points[index] ?? last
    d += ` C ${x0 + STEP / 2} ${y0.toFixed(2)} ${x1 - STEP / 2} ${y1.toFixed(2)} ${x1} ${y1.toFixed(2)}`
  }
  return `${d} L ${WEEKS.length * STEP} ${last[1].toFixed(2)}`
})()

/**
 * Pathway, chapter four: what is happening now, the quarter's series.
 *
 * The series runs from the road to Emmaus to Paul in Rome, so it is drawn as a road:
 * thirteen Sabbaths along one winding line, walked so far in red, with this Sabbath
 * marked and brought into view. The road scrolls sideways (drag it, swipe it, or use
 * Earlier and Later). Below it, the Tuesday practice opens one word at a time.
 *
 * `current` is which Sabbath is this one, worked out on the server (the page is
 * cached for a minute, so "this Sabbath" is never a stale guess in the browser).
 * Before the series it is the first Sabbath with `upcoming` set; after, it is null.
 */
export function PathwayNow({ current, upcoming }: { current: number | null; upcoming: boolean }) {
  const base = useId()
  const roadRef = useRef<HTMLDivElement>(null)
  const drag = useRef({ x: 0, left: 0, on: false })
  const [open, setOpen] = useState(0)

  // Bring this Sabbath to the middle of the road, without moving the page.
  useEffect(() => {
    const road = roadRef.current
    if (!road || current === null) return
    const stop = road.querySelector<HTMLElement>(`[data-week="${current}"]`)
    if (!stop) return
    road.scrollLeft = stop.offsetLeft - (road.clientWidth - stop.offsetWidth) / 2
  }, [current])

  function nudge(direction: 1 | -1) {
    const road = roadRef.current
    if (!road) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    road.scrollBy({
      left: direction * road.clientWidth * 0.6,
      behavior: reduced ? 'auto' : 'smooth',
    })
  }

  function onPointerDown(event: React.PointerEvent<HTMLDivElement>) {
    if (event.pointerType !== 'mouse' || event.button !== 0) return
    drag.current = { x: event.clientX, left: event.currentTarget.scrollLeft, on: true }
    event.currentTarget.setPointerCapture(event.pointerId)
    event.currentTarget.classList.add('is-dragging')
  }

  function onPointerMove(event: React.PointerEvent<HTMLDivElement>) {
    if (!drag.current.on) return
    event.currentTarget.scrollLeft = drag.current.left - (event.clientX - drag.current.x)
  }

  function onPointerUp(event: React.PointerEvent<HTMLDivElement>) {
    drag.current.on = false
    event.currentTarget.classList.remove('is-dragging')
  }

  const walked = current === null ? 1 : upcoming ? 0 : (current + 0.5) / WEEKS.length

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

      <div className="pw-road-block">
        <div className="pw-wrap pw-road-bar">
          <h3 className="pw-road-title" id={`${base}-road`}>
            Thirteen Sabbaths, from Emmaus to Rome
          </h3>
          <div className="pw-road-nudge">
            <button className="pw-road-button" onClick={() => nudge(-1)} type="button">
              Earlier
            </button>
            <button className="pw-road-button" onClick={() => nudge(1)} type="button">
              Later
            </button>
          </div>
        </div>

        <div
          ref={roadRef}
          aria-labelledby={`${base}-road`}
          className="pw-road"
          onPointerCancel={onPointerUp}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          role="region"
          tabIndex={0}
        >
          <div className="pw-road-track" style={{ '--weeks': WEEKS.length } as React.CSSProperties}>
            <svg
              aria-hidden="true"
              className="pw-road-line"
              preserveAspectRatio="none"
              viewBox={`0 0 ${WEEKS.length * STEP} ${ROAD_HEIGHT}`}
            >
              <path
                className="pw-road-ahead"
                d={ROAD}
                pathLength={1}
                vectorEffect="non-scaling-stroke"
              />
              <path
                className="pw-road-walked"
                d={ROAD}
                pathLength={1}
                strokeDasharray={`${walked} 1`}
                vectorEffect="non-scaling-stroke"
              />
            </svg>
            <ol className="pw-road-stops">
              {WEEKS.map((week, index) => {
                const isCurrent = index === current
                const state =
                  current === null || (index < current && !upcoming)
                    ? 'past'
                    : isCurrent
                      ? 'current'
                      : 'ahead'
                return (
                  <li
                    key={week.date}
                    aria-current={isCurrent && !upcoming ? 'date' : undefined}
                    className="pw-road-stop"
                    data-state={state}
                    data-week={index}
                    style={{ '--y': roadY(index) } as React.CSSProperties}
                  >
                    <span aria-hidden="true" className="pw-road-dot" />
                    {isCurrent ? (
                      <span className="pw-road-flag">{upcoming ? 'Begins' : 'This Sabbath'}</span>
                    ) : null}
                    <time className="pw-road-date" dateTime={week.date}>
                      {monthDay(week.date)}
                    </time>
                    <span className="pw-road-passage">{week.passage}</span>
                    <span className="pw-road-focus">{week.focus}</span>
                  </li>
                )
              })}
            </ol>
          </div>
        </div>
      </div>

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

/** `2027-01-02` as "Jan 2". Parsed and formatted in UTC so the day cannot slip. */
function monthDay(plainDate: string) {
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(`${plainDate}T00:00:00Z`))
}
