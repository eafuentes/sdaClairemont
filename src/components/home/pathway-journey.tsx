'use client'

import { useEffect, useEffectEvent, useId, useRef, useState } from 'react'

import { currentCampaign } from '@/content/discipleshift'
import { googleCalendarUrl, type SabbathMorning } from '@/lib/sabbath-calendar'

const WEEKS = currentCampaign.weeks
const LAST = WEEKS.length - 1
const WEEK_MS = 7 * 24 * 60 * 60 * 1000

/** A plain `YYYY-MM-DD` date at midnight UTC, so no time zone can move the day. */
function utc(plainDate: string) {
  return new Date(`${plainDate}T00:00:00Z`)
}

const format = (options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat('en-US', { ...options, timeZone: 'UTC' })
const MONTH = format({ month: 'short' })
const MONTH_DAY = format({ month: 'short', day: 'numeric' })
const LONG_DATE = format({ weekday: 'long', month: 'long', day: 'numeric' })

/** "This Sabbath", "Next Sabbath", "In 3 weeks", "2 weeks ago" and so on. */
function relative(weeks: number) {
  if (weeks === 0) return 'This Sabbath'
  if (weeks === 1) return 'Next Sabbath'
  if (weeks === -1) return 'Last Sabbath'
  return weeks > 1 ? `In ${weeks} weeks` : `${-weeks} weeks ago`
}

const clampWeek = (value: number) => Math.min(LAST, Math.max(0, value))

/**
 * The quarter's thirteen Sabbaths as a deck of cards in depth: the Sabbath in front
 * faces you, the ones before and after it turn away to either side and fall back,
 * so the series reads as a road running off in both directions.
 *
 * Swipe or drag the deck (a fling carries it several Sabbaths), tap a card at the
 * side, use a trackpad, the arrow keys, Earlier and Later, or the strip of thirteen
 * underneath. Everything that moves is CSS reading one number, `--p`: which Sabbath
 * is in front, with fractions in between, so the cards follow a finger exactly.
 *
 * The page only gives up a gesture that is clearly sideways, so scrolling down past
 * the deck on a phone works as it always does. The card in front can go into a
 * calendar, one Sabbath or the whole series, with its reminders (see
 * lib/sabbath-calendar). `sabbath` is the coming Sabbath, worked out on the server.
 */
export function PathwayJourney({
  sabbath,
  morning,
  siteUrl,
}: {
  sabbath: string
  morning: SabbathMorning
  siteUrl: string
}) {
  const base = useId()
  const stageRef = useRef<HTMLDivElement>(null)

  const first = WEEKS[0]?.date ?? sabbath
  const current = WEEKS.findIndex((week) => week.date === sabbath)
  const before = sabbath < first
  /** Where the deck rests: this Sabbath, else whichever end of the series is nearer. */
  const home = current >= 0 ? current : before ? 0 : LAST

  const [active, setActive] = useState(home)
  /** Which card's calendar choices are open; they close as soon as the deck moves. */
  const [menu, setMenu] = useState<number | null>(null)
  const activeRef = useRef(home)
  const position = useRef(home)
  const frame = useRef(0)
  const settle = useRef<number | undefined>(undefined)
  const drag = useRef({ x: 0, from: 0, on: false, moved: false, lastX: 0, lastT: 0, velocity: 0 })

  function reduced() {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches
  }

  /** Pixels of drag that move the deck by one Sabbath: the space between two cards. */
  function stepWidth() {
    const stage = stageRef.current
    const card = stage?.querySelector<HTMLElement>('.pw-card')
    if (!stage || !card) return 1
    const ratio = Number.parseFloat(getComputedStyle(stage).getPropertyValue('--spread')) || 0.7
    return card.offsetWidth * ratio
  }

  function render(at: number) {
    position.current = at
    stageRef.current?.style.setProperty('--p', at.toFixed(4))
    const nearest = clampWeek(Math.round(at))
    if (nearest !== activeRef.current) {
      activeRef.current = nearest
      setActive(nearest)
    }
  }

  function stop() {
    cancelAnimationFrame(frame.current)
    window.clearTimeout(settle.current)
  }

  /** Glides the deck to Sabbath `index`, easing out, or jumps there with reduced motion. */
  function goTo(index: number) {
    stop()
    setMenu(null)
    const target = clampWeek(index)
    const from = position.current
    if (reduced() || from === target) {
      render(target)
      return
    }
    const start = performance.now()
    const duration = Math.min(900, 380 + Math.abs(target - from) * 70)
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / duration)
      render(from + (target - from) * (1 - (1 - t) ** 4))
      if (t < 1) frame.current = requestAnimationFrame(step)
    }
    frame.current = requestAnimationFrame(step)
  }

  /** Past either end the deck gives a little, then springs back. */
  function resist(at: number) {
    if (at < 0) return at * 0.3
    if (at > LAST) return LAST + (at - LAST) * 0.3
    return at
  }

  function onPointerDown(event: React.PointerEvent<HTMLDivElement>) {
    drag.current.moved = false
    if (event.pointerType === 'mouse' && event.button !== 0) return
    stop()
    const now = performance.now()
    drag.current = {
      x: event.clientX,
      from: position.current,
      on: true,
      moved: false,
      lastX: event.clientX,
      lastT: now,
      velocity: 0,
    }
  }

  function onPointerMove(event: React.PointerEvent<HTMLDivElement>) {
    const state = drag.current
    if (!state.on) return
    const dx = event.clientX - state.x
    if (!state.moved) {
      if (Math.abs(dx) < 6) return
      state.moved = true
      event.currentTarget.setPointerCapture(event.pointerId)
      event.currentTarget.classList.add('is-dragging')
    }
    const width = stepWidth()
    const now = performance.now()
    const dt = Math.max(1, now - state.lastT)
    state.velocity = (state.lastX - event.clientX) / width / dt
    state.lastX = event.clientX
    state.lastT = now
    render(resist(state.from - dx / width))
  }

  function onPointerUp(event: React.PointerEvent<HTMLDivElement>) {
    const state = drag.current
    if (!state.on) return
    state.on = false
    if (!state.moved) return
    event.currentTarget.classList.remove('is-dragging')
    // A flick carries on: a quick one by several Sabbaths, a slow release to the nearest.
    const fling = performance.now() - state.lastT > 80 ? 0 : state.velocity * 220
    goTo(Math.round(position.current + Math.max(-4, Math.min(4, fling))))
  }

  function onClick(event: React.MouseEvent<HTMLDivElement>) {
    if (drag.current.moved) return
    const target = event.target as HTMLElement
    if (target.closest('a, button')) return
    const card = target.closest<HTMLElement>('[data-index]')
    if (card && Number(card.dataset.index) !== activeRef.current) goTo(Number(card.dataset.index))
  }

  function onKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    if (event.key === 'Escape' && menu !== null) {
      setMenu(null)
      stageRef.current?.querySelector<HTMLElement>('.pw-card[data-on] .pw-cal-toggle')?.focus()
      return
    }
    // Keys pressed inside the card (on its calendar choices) belong to those controls.
    if (event.target !== event.currentTarget) return
    const keys: Record<string, number> = {
      ArrowRight: active + 1,
      ArrowLeft: active - 1,
      Home: 0,
      End: LAST,
    }
    const next = keys[event.key]
    if (next === undefined) return
    event.preventDefault()
    goTo(next)
  }

  // A trackpad's sideways swipe turns the deck too, and it settles once the hand stops.
  const onWheel = useEffectEvent((event: WheelEvent) => {
    if (Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return
    event.preventDefault()
    stop()
    render(resist(position.current + event.deltaX / stepWidth()))
    settle.current = window.setTimeout(() => goTo(Math.round(position.current)), 140)
  })

  useEffect(() => {
    const stage = stageRef.current
    if (!stage) return
    const listener = (event: WheelEvent) => onWheel(event)
    stage.addEventListener('wheel', listener, { passive: false })
    return () => {
      stage.removeEventListener('wheel', listener)
      cancelAnimationFrame(frame.current)
      window.clearTimeout(settle.current)
    }
  }, [])

  const homeLabel = current >= 0 ? 'This Sabbath' : before ? 'First Sabbath' : 'Last Sabbath'

  return (
    <div className="pw-journey">
      <div className="pw-wrap pw-journey-bar">
        <h3 className="pw-journey-title" id={`${base}-title`}>
          Thirteen Sabbaths, from Emmaus to Rome
        </h3>
        <p aria-hidden="true" className="pw-journey-hint">
          Swipe through the series
        </p>
      </div>

      <div
        ref={stageRef}
        aria-labelledby={`${base}-title`}
        aria-roledescription="carousel"
        className="pw-stage"
        onClick={onClick}
        onKeyDown={onKeyDown}
        onPointerCancel={onPointerUp}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        role="region"
        style={{ '--p': home } as React.CSSProperties}
        tabIndex={0}
      >
        <div aria-live="polite" className="pw-deck">
          {WEEKS.map((week, index) => {
            const date = utc(week.date)
            const weeksAway = Math.round((date.getTime() - utc(sabbath).getTime()) / WEEK_MS)
            return (
              <div
                key={week.date}
                aria-hidden={index !== active}
                aria-label={`${index + 1} of ${WEEKS.length}`}
                aria-roledescription="slide"
                className="pw-card"
                data-index={index}
                data-on={index === active ? '' : undefined}
                data-this={index === current ? '' : undefined}
                role="group"
                style={{ '--i': index } as React.CSSProperties}
              >
                <p className="pw-card-when">{relative(weeksAway)}</p>
                <div className="pw-card-body">
                  <p className="pw-card-date">
                    <span className="sr-only">{LONG_DATE.format(date)}</span>
                    <span aria-hidden="true">
                      <span className="pw-card-month">{MONTH.format(date)}</span>{' '}
                      {date.getUTCDate()}
                    </span>
                  </p>
                  <p className="pw-card-place">{week.place}</p>
                  <p className="pw-card-focus">{week.focus}</p>
                  <p className="pw-card-passage">{week.passage}</p>
                </div>
                <div className="pw-card-foot">
                  <div className="pw-card-foot-row">
                    <span aria-hidden="true">
                      Sabbath {index + 1} of {WEEKS.length}
                    </span>
                    <button
                      aria-controls={`${base}-cal-${index}`}
                      aria-expanded={menu === index && index === active}
                      className="pw-cal-toggle"
                      onClick={() => setMenu(menu === index ? null : index)}
                      tabIndex={index === active ? 0 : -1}
                      type="button"
                    >
                      Add to calendar
                    </button>
                  </div>
                  <span aria-hidden="true" className="pw-card-progress">
                    <span style={{ width: `${((index + 1) / WEEKS.length) * 100}%` }} />
                  </span>
                  <div
                    className="pw-cal-menu"
                    hidden={!(menu === index && index === active)}
                    id={`${base}-cal-${index}`}
                  >
                    <p className="pw-cal-note">
                      With a reminder the evening before, and an hour before Sabbath School.
                    </p>
                    <a className="pw-cal-option" href={`/calendar/${week.date}.ics`}>
                      Apple Calendar or Outlook
                    </a>
                    <a
                      className="pw-cal-option"
                      href={googleCalendarUrl(
                        {
                          week,
                          number: index + 1,
                          of: WEEKS.length,
                          series: currentCampaign.title,
                        },
                        morning,
                        siteUrl,
                      )}
                      rel="noreferrer noopener"
                      target="_blank"
                    >
                      Google Calendar<span className="sr-only"> (opens in a new tab)</span>
                    </a>
                    <a className="pw-cal-option" href="/calendar/series.ics">
                      All {WEEKS.length} Sabbaths of the series
                    </a>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      <div className="pw-wrap">
        <div aria-hidden="true" className="pw-strip" onClick={onClick}>
          {WEEKS.map((week, index) => (
            <span
              key={week.date}
              className="pw-strip-week"
              data-index={index}
              data-on={index === active ? '' : undefined}
              data-state={
                index === current
                  ? 'this'
                  : (current >= 0 ? index < current : !before)
                    ? 'past'
                    : 'ahead'
              }
            >
              <span className="pw-strip-mark" />
            </span>
          ))}
        </div>
        <div aria-hidden="true" className="pw-strip-ends">
          <span>{MONTH_DAY.format(utc(first))}, Emmaus</span>
          <span>Rome, {MONTH_DAY.format(utc(WEEKS[LAST]?.date ?? first))}</span>
        </div>

        <div className="pw-journey-controls">
          <button
            className="pw-journey-button"
            disabled={active === 0}
            onClick={() => goTo(active - 1)}
            type="button"
          >
            Earlier
          </button>
          <button
            className="pw-journey-button"
            disabled={active === home}
            onClick={() => goTo(home)}
            type="button"
          >
            {homeLabel}
          </button>
          <button
            className="pw-journey-button"
            disabled={active === LAST}
            onClick={() => goTo(active + 1)}
            type="button"
          >
            Later
          </button>
        </div>
      </div>
    </div>
  )
}
