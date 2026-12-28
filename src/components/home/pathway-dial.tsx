'use client'

import { useEffect, useId, useRef, useState } from 'react'

import { currentCampaign } from '@/content/discipleshift'

const WEEKS = currentCampaign.weeks
const LAST = WEEKS.length - 1
const WEEK_MS = 7 * 24 * 60 * 60 * 1000

/** A plain `YYYY-MM-DD` date at midnight UTC, so no time zone can move the day. */
function utc(plainDate: string) {
  return new Date(`${plainDate}T00:00:00Z`)
}

const format = (options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat('en-US', { ...options, timeZone: 'UTC' })
const SHORT_MONTH = format({ month: 'short' })
const MONTH_DAY = format({ month: 'short', day: 'numeric' })
const LONG_DATE = format({ weekday: 'long', month: 'long', day: 'numeric' })

/** The months the series runs through, in order, and which of them each Sabbath is in. */
const MONTHS = [...new Set(WEEKS.map((week) => SHORT_MONTH.format(utc(week.date))))]
const MONTH_OF = WEEKS.map((week) => MONTHS.indexOf(SHORT_MONTH.format(utc(week.date))))

/**
 * Where the month reel sits when the dial is at `position`. It holds through most of
 * a week and turns over in the middle, like the month on a mechanical calendar.
 */
function monthAt(position: number) {
  const index = Math.min(Math.floor(position), LAST)
  const from = MONTH_OF[index] ?? 0
  const to = MONTH_OF[Math.min(index + 1, LAST)] ?? from
  const turn = Math.min(1, Math.max(0, (position - index - 0.3) / 0.4))
  return from + (to - from) * turn
}

/** "This Sabbath", "Next Sabbath", "In 3 weeks", "2 weeks ago" and so on. */
function relative(weeks: number) {
  if (weeks === 0) return 'This Sabbath'
  if (weeks === 1) return 'Next Sabbath'
  if (weeks === -1) return 'Last Sabbath'
  return weeks > 1 ? `In ${weeks} weeks` : `${-weeks} weeks ago`
}

/**
 * The quarter as a dial: thirteen Sabbaths on a ruler of days, read through a red
 * needle. Turn it (swipe, drag, the arrow keys, Earlier and Later) and the big date
 * rolls over like a calendar, the month only when the month changes, while the place,
 * the focus and the passage for that Sabbath slide in beside it. The days already
 * walked are bright, the ones ahead are faint, and this Sabbath carries its name.
 *
 * Everything that moves reads one number, `--p`: how far along the ruler the needle
 * is, in Sabbaths. The ruler is the page's own sideways scroll, so it has a phone's
 * momentum and snaps to a Sabbath when it comes to rest. To a screen reader it is a
 * slider, and its value is the Sabbath with its passage.
 *
 * `sabbath` is the coming Sabbath, worked out on the server.
 */
export function PathwayDial({ sabbath }: { sabbath: string }) {
  const base = useId()
  const dialRef = useRef<HTMLDivElement>(null)
  const rulerRef = useRef<HTMLDivElement>(null)
  const drag = useRef({ x: 0, left: 0, on: false, moved: false })

  const first = WEEKS[0]?.date ?? sabbath
  const current = WEEKS.findIndex((week) => week.date === sabbath)
  const before = sabbath < first
  /** Where the dial rests: this Sabbath, else whichever end of the series is nearer. */
  const home = current >= 0 ? current : before ? 0 : LAST
  const [active, setActive] = useState(home)
  const activeRef = useRef(home)

  function weekWidth() {
    return rulerRef.current?.querySelector<HTMLElement>('li')?.offsetWidth ?? 0
  }

  function reduced() {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches
  }

  // Open at this Sabbath, and stay on the same one when the ruler changes size.
  useEffect(() => {
    const ruler = rulerRef.current
    if (!ruler) return
    const place = () => {
      ruler.scrollLeft = activeRef.current * weekWidth()
    }
    place()
    const observer = new ResizeObserver(place)
    observer.observe(ruler)
    return () => observer.disconnect()
  }, [])

  function onScroll() {
    const ruler = rulerRef.current
    const dial = dialRef.current
    const width = weekWidth()
    if (!ruler || !dial || !width) return
    const position = Math.min(LAST, Math.max(0, ruler.scrollLeft / width))
    dial.style.setProperty('--p', position.toFixed(4))
    dial.style.setProperty('--m', monthAt(position).toFixed(4))
    const nearest = Math.round(position)
    if (nearest !== activeRef.current) {
      activeRef.current = nearest
      setActive(nearest)
    }
  }

  function goTo(index: number) {
    const ruler = rulerRef.current
    if (!ruler) return
    const target = Math.min(LAST, Math.max(0, index))
    ruler.scrollTo({ left: target * weekWidth(), behavior: reduced() ? 'auto' : 'smooth' })
  }

  function onKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    const steps: Record<string, number> = {
      ArrowRight: active + 1,
      ArrowUp: active + 1,
      ArrowLeft: active - 1,
      ArrowDown: active - 1,
      PageUp: active + 4,
      PageDown: active - 4,
      Home: 0,
      End: LAST,
    }
    const next = steps[event.key]
    if (next === undefined) return
    event.preventDefault()
    goTo(next)
  }

  // A mouse drags the ruler the way a finger swipes it; a tap on a Sabbath goes there.
  function onPointerDown(event: React.PointerEvent<HTMLDivElement>) {
    drag.current.moved = false
    if (event.pointerType !== 'mouse' || event.button !== 0) return
    drag.current = {
      x: event.clientX,
      left: event.currentTarget.scrollLeft,
      on: true,
      moved: false,
    }
  }

  function onPointerMove(event: React.PointerEvent<HTMLDivElement>) {
    const state = drag.current
    if (!state.on) return
    const dx = event.clientX - state.x
    if (!state.moved && Math.abs(dx) > 4) {
      state.moved = true
      event.currentTarget.setPointerCapture(event.pointerId)
      event.currentTarget.classList.add('is-dragging')
    }
    if (state.moved) event.currentTarget.scrollLeft = state.left - dx
  }

  function onPointerUp(event: React.PointerEvent<HTMLDivElement>) {
    const state = drag.current
    if (!state.on) return
    state.on = false
    if (!state.moved) return
    event.currentTarget.classList.remove('is-dragging')
    const width = weekWidth()
    if (width) goTo(Math.round(event.currentTarget.scrollLeft / width))
  }

  const homeLabel = current >= 0 ? 'This Sabbath' : before ? 'First Sabbath' : 'Last Sabbath'
  const activeWeek = WEEKS[active]

  return (
    <div
      ref={dialRef}
      className="pw-dial"
      style={{ '--p': home, '--m': MONTH_OF[home] ?? 0 } as React.CSSProperties}
    >
      <div className="pw-wrap">
        <h3 className="pw-dial-title" id={`${base}-title`}>
          Thirteen Sabbaths, from Emmaus to Rome
        </h3>

        <div className="pw-dial-read">
          <p aria-hidden="true" className="pw-dial-date">
            <span className="pw-dial-reel">
              <span className="pw-dial-strip pw-dial-months">
                {MONTHS.map((month) => (
                  <span key={month}>{month}</span>
                ))}
              </span>
            </span>
            <span className="pw-dial-reel pw-dial-day">
              <span className="pw-dial-strip pw-dial-days">
                {WEEKS.map((week) => (
                  <span key={week.date}>{utc(week.date).getUTCDate()}</span>
                ))}
              </span>
            </span>
          </p>

          <div className="pw-dial-panels">
            {WEEKS.map((week, index) => (
              <div
                key={week.date}
                aria-hidden={index !== active}
                className="pw-dial-panel"
                style={{ '--i': index } as React.CSSProperties}
              >
                <p className="pw-dial-when">
                  {relative(
                    Math.round((utc(week.date).getTime() - utc(sabbath).getTime()) / WEEK_MS),
                  )}
                  <span className="sr-only">, {LONG_DATE.format(utc(week.date))}</span>
                </p>
                <p className="pw-dial-place">{week.place}</p>
                <p className="pw-dial-focus">{week.focus}</p>
                <p className="pw-dial-passage">{week.passage}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="pw-dial-gauge">
        <span aria-hidden="true" className="pw-dial-needle" />
        <div
          ref={rulerRef}
          aria-labelledby={`${base}-title`}
          aria-valuemax={WEEKS.length}
          aria-valuemin={1}
          aria-valuenow={active + 1}
          aria-valuetext={
            activeWeek
              ? `${LONG_DATE.format(utc(activeWeek.date))}, ${activeWeek.place}: ${activeWeek.passage}`
              : undefined
          }
          className="pw-dial-ruler"
          onClick={(event) => {
            const week = (event.target as HTMLElement).closest<HTMLElement>('[data-index]')
            if (week && !drag.current.moved) goTo(Number(week.dataset.index))
          }}
          onKeyDown={onKeyDown}
          onPointerCancel={onPointerUp}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onScroll={onScroll}
          role="slider"
          tabIndex={0}
        >
          <ol aria-hidden="true" className="pw-dial-weeks">
            {WEEKS.map((week, index) => {
              const walked = current >= 0 ? index < current : !before
              return (
                <li
                  key={week.date}
                  className="pw-dial-week"
                  data-on={index === active ? '' : undefined}
                  data-state={index === current ? 'current' : walked ? 'past' : 'ahead'}
                  data-index={index}
                  style={{ '--i': index } as React.CSSProperties}
                >
                  {index === current || (before && index === 0) ? (
                    <span className="pw-dial-flag">{before ? 'Begins' : 'This Sabbath'}</span>
                  ) : null}
                  <span className="pw-dial-tick" />
                  <span className="pw-dial-label">{MONTH_DAY.format(utc(week.date))}</span>
                </li>
              )
            })}
          </ol>
        </div>
      </div>

      <div className="pw-wrap pw-dial-controls">
        <button
          className="pw-dial-button"
          disabled={active === 0}
          onClick={() => goTo(active - 1)}
          type="button"
        >
          Earlier
        </button>
        <button
          className="pw-dial-button"
          disabled={active === home}
          onClick={() => goTo(home)}
          type="button"
        >
          {homeLabel}
        </button>
        <button
          className="pw-dial-button"
          disabled={active === LAST}
          onClick={() => goTo(active + 1)}
          type="button"
        >
          Later
        </button>
      </div>
    </div>
  )
}
