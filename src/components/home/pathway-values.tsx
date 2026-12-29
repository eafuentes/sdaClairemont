'use client'

import Image from 'next/image'
import { useEffect, useId, useRef, useState } from 'react'

import { pathwayValues } from '@/content/discipleshift'

const COUNT = pathwayValues.length

/** Horizontal travel, in pixels, that turns the page rather than nudging it. */
const SLIDE = 64
/** How long the turned page takes to leave before it slips under the stack. */
const OUT_MS = 420

type Leaving = { index: number; dir: 'left' | 'right' }

/**
 * Pathway, "What we value": the three values as a stack of paper.
 *
 * One sheet sits on top, the other two lie under it, a little askew, their edges
 * showing. Each is a photograph of the church with the kit's illustration pinned to
 * its corner: the people, and the picture the brief gives the value. Slide the top
 * sheet sideways and it leaves, then slips back under the stack, and the next one
 * lifts into place. Next does the same, as on Poster's values deck, and the names
 * beside the stack are tabs, so the gesture is never the only way in.
 *
 * The stack is a CSS grid with every sheet in the same cell, so it is as tall as the
 * longest value and nothing is cut off on a narrow phone.
 */
export function PathwayValues() {
  const base = useId()
  const [active, setActive] = useState(0)
  const [leaving, setLeaving] = useState<Leaving | null>(null)
  const sheets = useRef<(HTMLDivElement | null)[]>([])
  const tabs = useRef<(HTMLButtonElement | null)[]>([])
  const drag = useRef({ x: 0, dx: 0, on: false, moved: false })
  const timer = useRef<number | undefined>(undefined)

  useEffect(() => () => window.clearTimeout(timer.current), [])

  function reduced() {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches
  }

  function release(sheet: HTMLElement | null | undefined) {
    if (!sheet) return
    sheet.classList.remove('is-dragging')
    sheet.style.removeProperty('--pw-drag')
  }

  function turnTo(next: number, dir: Leaving['dir']) {
    if (next === active) return
    window.clearTimeout(timer.current)
    // A page still on its way out from the last turn lands now, wherever it was dropped.
    sheets.current.forEach((other, index) => {
      if (index !== active) release(other)
    })
    const sheet = sheets.current[active]
    if (reduced()) {
      release(sheet)
      setLeaving(null)
    } else {
      // The page leaves from wherever the hand let go of it, then the drag is cleared.
      setLeaving({ index: active, dir })
      timer.current = window.setTimeout(() => {
        release(sheet)
        setLeaving(null)
      }, OUT_MS)
    }
    setActive(next)
  }

  const nextOf = (index: number) => (index + 1) % COUNT
  const previousOf = (index: number) => (index - 1 + COUNT) % COUNT

  function onPointerDown(event: React.PointerEvent<HTMLDivElement>) {
    if (event.pointerType === 'mouse' && event.button !== 0) return
    drag.current = { x: event.clientX, dx: 0, on: true, moved: false }
  }

  function onPointerMove(event: React.PointerEvent<HTMLDivElement>) {
    const state = drag.current
    if (!state.on) return
    state.dx = event.clientX - state.x
    const sheet = event.currentTarget
    if (!state.moved && Math.abs(state.dx) > 8) {
      state.moved = true
      sheet.setPointerCapture(event.pointerId)
      sheet.classList.add('is-dragging')
    }
    if (state.moved && !reduced()) sheet.style.setProperty('--pw-drag', String(state.dx))
  }

  function onPointerEnd(event: React.PointerEvent<HTMLDivElement>) {
    const state = drag.current
    if (!state.on) return
    state.on = false
    if (state.moved && Math.abs(state.dx) > SLIDE) {
      if (state.dx < 0) turnTo(nextOf(active), 'left')
      else turnTo(previousOf(active), 'right')
    } else {
      release(event.currentTarget)
    }
  }

  function onTabKey(event: React.KeyboardEvent<HTMLButtonElement>) {
    const keys: Record<string, number> = {
      ArrowRight: nextOf(active),
      ArrowDown: nextOf(active),
      ArrowLeft: previousOf(active),
      ArrowUp: previousOf(active),
      Home: 0,
      End: COUNT - 1,
    }
    const next = keys[event.key]
    if (next === undefined) return
    event.preventDefault()
    turnTo(next, next > active ? 'left' : 'right')
    tabs.current[next]?.focus()
  }

  return (
    <div className="pw-values">
      <div className="pw-values-side">
        <h3 className="pw-h3" id={`${base}-heading`}>
          What we value
        </h3>
        <div aria-labelledby={`${base}-heading`} className="pw-values-tabs" role="tablist">
          {pathwayValues.map((value, index) => (
            <button
              key={value.name}
              ref={(node) => {
                tabs.current[index] = node
              }}
              aria-controls={`${base}-sheet-${index}`}
              aria-selected={active === index}
              className="pw-values-tab"
              id={`${base}-tab-${index}`}
              onClick={() => turnTo(index, index > active ? 'left' : 'right')}
              onKeyDown={onTabKey}
              role="tab"
              tabIndex={active === index ? 0 : -1}
              type="button"
            >
              <span aria-hidden="true" className="pw-values-tab-art">
                <Image alt="" fill sizes="3rem" src={value.art} unoptimized />
              </span>
              {value.name}
            </button>
          ))}
        </div>
      </div>

      <div className="pw-values-desk">
        <div className="pw-paper">
          {pathwayValues.map((value, index) => {
            const depth = (index - active + COUNT) % COUNT
            const isTop = depth === 0
            const isLeaving = leaving?.index === index
            return (
              <div
                key={value.name}
                ref={(node) => {
                  sheets.current[index] = node
                }}
                aria-hidden={!isTop}
                aria-labelledby={`${base}-tab-${index}`}
                className="pw-sheet"
                data-depth={depth}
                data-leaving={isLeaving ? leaving.dir : undefined}
                id={`${base}-sheet-${index}`}
                inert={!isTop}
                onPointerCancel={isTop ? onPointerEnd : undefined}
                onPointerDown={isTop ? onPointerDown : undefined}
                onPointerMove={isTop ? onPointerMove : undefined}
                onPointerUp={isTop ? onPointerEnd : undefined}
                role="tabpanel"
                tabIndex={isTop ? 0 : -1}
              >
                <span className="pw-sheet-media">
                  <span className="pw-sheet-photo">
                    <Image
                      alt={value.photo.alt}
                      className="object-cover"
                      draggable={false}
                      fill
                      sizes="(min-width: 1024px) 26rem, 85vw"
                      src={value.photo.src}
                      style={{ objectPosition: value.photo.position }}
                    />
                  </span>
                  <span className="pw-sheet-badge">
                    <Image
                      alt=""
                      draggable={false}
                      fill
                      sizes="4.5rem"
                      src={value.art}
                      unoptimized
                    />
                  </span>
                </span>
                <span className="pw-sheet-words">
                  <span className="pw-sheet-name">{value.name}</span>
                  <span className="pw-sheet-line">{value.line}</span>
                  <span className="pw-sheet-detail">{value.detail}</span>
                </span>
              </div>
            )
          })}
        </div>
        <div className="pw-values-foot">
          <p aria-hidden="true" className="pw-values-hint">
            Slide the page to turn it.
          </p>
          <button
            className="pw-button pw-button-outline"
            onClick={() => turnTo(nextOf(active), 'left')}
            type="button"
          >
            Next value
          </button>
        </div>
      </div>
    </div>
  )
}
