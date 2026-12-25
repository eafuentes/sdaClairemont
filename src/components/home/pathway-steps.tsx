'use client'

import { m, useMotionValueEvent, useReducedMotion, useScroll, useTransform } from 'motion/react'
import Image from 'next/image'
import Link from 'next/link'
import { useRef, useState } from 'react'

import { pathwayStages } from '@/content/discipleshift'

const LAST = pathwayStages.length - 1

/*
 * Each stage holds still for a stretch of scroll, then the strip slides to the next.
 * HOLDS are the progress points where stage i sits centred; the moves happen between.
 */
const HOLD = 0.1
const HOLDS = pathwayStages.map((_, index) => index / LAST)
const INPUT = HOLDS.flatMap((at) => [Math.max(0, at - HOLD), Math.min(1, at + HOLD)])
const AT_STAGE = HOLDS.flatMap((_, index) => [index, index])

/**
 * Pathway, chapter three: the four stages as one sequence.
 *
 * On a desktop the chapter holds still while the page scrolls, and the stages pass
 * through it one at a time, left to right, with the track above filling in red. The
 * stops on the track jump to a stage, so nobody has to scroll to reach Multiply.
 *
 * On a phone, or with reduced motion, the same markup is an ordinary list: one stage
 * after another, each with its illustration and its action. The CSS decides which.
 */
export function PathwaySteps() {
  const sectionRef = useRef<HTMLElement>(null)
  const reduced = useReducedMotion()
  const [active, setActive] = useState(0)
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['start start', 'end end'] })

  const position = useTransform(scrollYProgress, INPUT, AT_STAGE)
  const x = useTransform(position, (at) => `${(-at / pathwayStages.length) * 100}%`)
  const fill = useTransform(position, (at) => at / LAST)

  useMotionValueEvent(position, 'change', (at) => {
    setActive(Math.round(at))
  })

  /** Scrolls the page to the point where stage `index` is centred in the strip. */
  function goTo(index: number) {
    const section = sectionRef.current
    if (!section) return
    const travel = section.offsetHeight - window.innerHeight
    if (travel <= 0) {
      document.getElementById(`pw-stage-${index}`)?.scrollIntoView({ block: 'start' })
      return
    }
    const top = section.getBoundingClientRect().top + window.scrollY
    window.scrollTo({ top: top + (travel * index) / LAST, behavior: reduced ? 'auto' : 'smooth' })
  }

  return (
    <section ref={sectionRef} aria-labelledby="pathway-steps-heading" className="pw-steps">
      <div className="pw-steps-stage">
        <div className="pw-steps-head">
          <div>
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

          <nav aria-label="Stages" className="pw-track">
            <m.span aria-hidden="true" className="pw-track-fill" style={{ scaleX: fill }} />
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
        </div>

        <div className="pw-steps-window">
          <m.ol className="pw-strip" style={{ x }}>
            {pathwayStages.map((stage, index) => (
              <li
                key={stage.stage}
                aria-labelledby={`pw-stage-${index}-name`}
                className="pw-stage"
                id={`pw-stage-${index}`}
                onFocus={() => {
                  if (active !== index) goTo(index)
                }}
              >
                <div className="pw-stage-art">
                  <Image
                    alt={stage.artAlt}
                    fill
                    sizes="(min-width: 1024px) 34vw, 40vw"
                    src={stage.art}
                    unoptimized
                  />
                </div>
                <div className="pw-stage-words">
                  <p className="pw-stage-shift">
                    <Image alt="" height={36} src={stage.mark} unoptimized width={36} />
                    {stage.shift}
                  </p>
                  <h3 className="pw-stage-name" id={`pw-stage-${index}-name`}>
                    {stage.stage}
                  </h3>
                  <p className="pw-stage-focus">{stage.focus}</p>
                  <p className="pw-stage-invite">{stage.invitation}</p>
                  <Link className="pw-button pw-button-navy" href={stage.action.href}>
                    {stage.action.label}
                  </Link>
                </div>
              </li>
            ))}
          </m.ol>
        </div>
      </div>
    </section>
  )
}
