'use client'

import { useMotionValueEvent, useReducedMotion, useScroll, useTransform } from 'motion/react'
import Image from 'next/image'
import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'

import { ShiftName, type ShiftTone } from '@/components/home/shift-name'
import { pathwayStages } from '@/content/discipleshift'

const LAST = pathwayStages.length - 1

/** The chapter's colour at each stage: white, grey, navy, red. */
const STAGE_TONE: readonly ShiftTone[] = ['light', 'light', 'navy', 'red']

/*
 * Each stage holds still for a stretch of scroll, then the wheel turns to the next.
 * HOLDS are the progress points where stage i sits in place; the turns happen between.
 */
const HOLD = 0.1
const HOLDS = pathwayStages.map((_, index) => index / LAST)
const INPUT = HOLDS.flatMap((at) => [Math.max(0, at - HOLD), Math.min(1, at + HOLD)])
const AT_STAGE = HOLDS.flatMap((_, index) => [index, index])

/**
 * Pathway, chapter three: the four stages as a wheel that turns.
 *
 * The chapter holds still while the page scrolls. The four illustrations sit on one
 * ring, Multiply leading back round to Encounter, because the pathway is a cycle: the
 * people we disciple begin it again. Scrolling turns the ring a quarter at a time; the
 * stage's name rolls past like a counter, its words and its button take their turn,
 * and the whole chapter changes colour, white to grey to navy to red.
 *
 * All of that is CSS reading one number, `--p` (0 to 3, the stage the wheel is at), so
 * the script only reports scroll. The stops above the name jump to a stage, so nobody
 * has to scroll to reach Multiply; with reduced motion they are the only way, and the
 * chapter is a single screen that changes without moving.
 */
export function PathwaySteps() {
  const runRef = useRef<HTMLDivElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotion()
  const [active, setActive] = useState(0)
  const { scrollYProgress } = useScroll({ target: runRef, offset: ['start start', 'end end'] })
  const position = useTransform(scrollYProgress, INPUT, AT_STAGE)

  useMotionValueEvent(position, 'change', (at) => {
    if (reduced) return
    stageRef.current?.style.setProperty('--p', at.toFixed(4))
    setActive(Math.round(at))
  })

  // Arriving mid-chapter (a reload, a back button) turns the wheel to wherever the page
  // is; the colours follow at the first scroll.
  useEffect(() => {
    if (reduced) return
    const at = position.get()
    stageRef.current?.style.setProperty('--p', at.toFixed(4))
  }, [position, reduced])

  /** Brings stage `index` into place: by scrolling there, or directly if nothing scrolls. */
  function goTo(index: number) {
    const run = runRef.current
    if (!run) return
    const travel = run.offsetHeight - window.innerHeight
    if (reduced || travel <= 0) {
      stageRef.current?.style.setProperty('--p', String(index))
      setActive(index)
      return
    }
    const top = run.getBoundingClientRect().top + window.scrollY
    window.scrollTo({ top: top + (travel * index) / LAST, behavior: 'smooth' })
  }

  return (
    <section aria-labelledby="pathway-steps-heading" className="pw-steps">
      <div className="pw-steps-intro pw-wrap">
        <Image
          alt="DiscipleSHIFT"
          className="pw-steps-wordmark"
          height={53}
          src="/images/discipleshift/wordmark.svg"
          unoptimized
          width={280}
        />
        <h2 className="pw-h2" id="pathway-steps-heading">
          Find your next step
        </h2>
        <p className="pw-steps-lede">
          Four stages of one journey with Jesus. Start wherever you are.
        </p>
      </div>

      <div ref={runRef} className="pw-steps-run">
        <div ref={stageRef} className="pw-steps-stage" data-stage={active}>
          <div aria-hidden="true" className="pw-wheel">
            <span className="pw-wheel-ring" />
            {pathwayStages.map((stage, index) => (
              <span
                key={stage.stage}
                className="pw-wheel-disc"
                data-current={active === index ? '' : undefined}
                style={{ '--i': index } as React.CSSProperties}
              >
                <Image
                  alt=""
                  fill
                  sizes="(min-width: 1024px) 16rem, 40vw"
                  src={stage.art}
                  unoptimized
                />
              </span>
            ))}
          </div>

          <div className="pw-steps-words">
            <nav aria-label="Stages" className="pw-track">
              <span aria-hidden="true" className="pw-track-line">
                <span className="pw-track-fill" />
              </span>
              <ol>
                {pathwayStages.map((stage, index) => (
                  <li key={stage.stage}>
                    <button
                      aria-current={active === index ? 'step' : undefined}
                      className="pw-track-stop"
                      onClick={() => goTo(index)}
                      type="button"
                    >
                      <span aria-hidden="true" className="pw-track-dot" />
                      {stage.stage}
                    </button>
                  </li>
                ))}
              </ol>
            </nav>

            <div aria-hidden="true" className="pw-reel">
              <span className="pw-reel-strip">
                {pathwayStages.map((stage) => (
                  <span key={stage.stage} className="pw-reel-word">
                    {stage.stage}
                  </span>
                ))}
              </span>
            </div>

            <div className="pw-panels">
              {pathwayStages.map((stage, index) => (
                <div
                  key={stage.stage}
                  aria-labelledby={`pw-stage-${index}-name`}
                  className="pw-panel"
                  data-current={active === index ? '' : undefined}
                  onFocus={() => {
                    if (active !== index) goTo(index)
                  }}
                  role="group"
                  style={{ '--i': index } as React.CSSProperties}
                >
                  <h3 className="sr-only" id={`pw-stage-${index}-name`}>
                    {stage.stage}
                  </h3>
                  <ShiftName
                    className="pw-panel-shift"
                    shift={stage.shift}
                    tone={STAGE_TONE[index] ?? 'light'}
                  />
                  <p className="pw-panel-focus">{stage.focus}</p>
                  <p className="pw-panel-invite">{stage.invitation}</p>
                  <Link className="pw-button pw-panel-button" href={stage.action.href}>
                    {stage.action.label}
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
