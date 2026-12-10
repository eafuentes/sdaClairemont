'use client'

import { useEffect, useRef, useState } from 'react'

import {
  DEFAULT_HOME_DESIGN,
  HOME_DESIGNS,
  type HomeDesign,
  isHomeDesign,
} from '@/content/direction'

const VOTE_KEY = 'home-design-vote'

type Saved = { voterId: string; design: HomeDesign }
type Status = 'idle' | 'sending' | 'sent' | 'error'

/** randomUUID needs a secure context and a recent browser; fall back to random bytes. */
function newVoterId(): string {
  if (typeof crypto.randomUUID === 'function') return crypto.randomUUID()
  const bytes = crypto.getRandomValues(new Uint8Array(16))
  bytes[6] = (bytes[6]! & 0x0f) | 0x40 // version 4
  bytes[8] = (bytes[8]! & 0x3f) | 0x80 // RFC 4122 variant
  const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('')
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`
}

function deviceKind(): 'phone' | 'tablet' | 'desktop' {
  if (window.matchMedia('(min-width: 1024px)').matches) return 'desktop'
  if (window.matchMedia('(min-width: 640px)').matches) return 'tablet'
  return 'phone'
}

function readSaved(): Saved | null {
  try {
    const saved = JSON.parse(localStorage.getItem(VOTE_KEY) ?? 'null') as Partial<Saved> | null
    if (saved?.voterId && isHomeDesign(saved.design)) return saved as Saved
  } catch {
    // Storage refused or unreadable: treat as a first vote.
  }
  return null
}

/**
 * The pastors' vote, beside the review switch.
 *
 * One vote per browser: a random id is kept in localStorage, and a second vote from
 * the same browser is a change of mind (the tally counts each id's latest row). The
 * vote is an insert-only row in Supabase `design_votes`; the publishable key can add
 * rows but never read them, so results are read in the Supabase dashboard.
 */
export function DesignVote({ labels }: { labels: Record<HomeDesign, string> }) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [saved, setSaved] = useState<Saved | null>(null)
  const [choice, setChoice] = useState<HomeDesign>(DEFAULT_HOME_DESIGN)
  const [status, setStatus] = useState<Status>('idle')

  // localStorage exists only in the browser, so the saved vote is read after mount.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- syncing from browser storage
    setSaved(readSaved())
  }, [])

  function open() {
    const showing = document.documentElement.dataset.homeDesign
    setChoice(isHomeDesign(showing) ? showing : DEFAULT_HOME_DESIGN)
    setStatus('idle')
    dialogRef.current?.showModal()
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const name = String(form.get('name') ?? '')
      .trim()
      .slice(0, 80)
    const comment = String(form.get('comment') ?? '')
      .trim()
      .slice(0, 1000)
    if (!name) return // `required` and `pattern` stop this in the browser; belt and braces.
    setStatus('sending')
    try {
      const voterId = saved?.voterId ?? newVoterId()
      // Loaded on send, not with the page: the Supabase client is most of this
      // component's weight, and only a voter needs it.
      const { createSupabaseBrowserClient } = await import('@/lib/supabase/client')
      const { error } = await createSupabaseBrowserClient()
        .from('design_votes')
        .insert({
          voter_id: voterId,
          design: choice,
          name,
          comment: comment || null,
          device: deviceKind(),
        })
      if (error) throw error
      const next = { voterId, design: choice }
      try {
        localStorage.setItem(VOTE_KEY, JSON.stringify(next))
      } catch {
        // The vote is recorded; only the "you voted" reminder is lost.
      }
      setSaved(next)
      setStatus('sent')
    } catch {
      setStatus('error')
    }
  }

  return (
    <>
      <button className="design-vote-trigger" onClick={open} type="button">
        {saved ? (
          <>
            <span aria-hidden="true">✓</span> Voted
            <span className="sr-only">: {labels[saved.design]}. Change your vote</span>
          </>
        ) : (
          'Vote'
        )}
      </button>

      <dialog aria-labelledby="design-vote-title" className="design-vote" ref={dialogRef}>
        {status === 'sent' ? (
          <div className="design-vote-body">
            <p className="design-vote-eyebrow">Thank you</p>
            <h2 className="design-vote-title" id="design-vote-title">
              You voted for {labels[choice]}.
            </h2>
            <p className="design-vote-note">
              You can come back and change your vote at any time; only your latest one counts.
            </p>
            <div className="design-vote-actions">
              <button
                className="ink-button ink-button-primary"
                onClick={() => dialogRef.current?.close()}
                type="button"
              >
                Done
              </button>
            </div>
          </div>
        ) : (
          <form className="design-vote-body" onSubmit={submit}>
            <p className="design-vote-eyebrow">Homepage review</p>
            <h2 className="design-vote-title" id="design-vote-title">
              Which design is your favorite?
            </h2>

            <fieldset className="design-vote-choices">
              <legend className="sr-only">Favorite design</legend>
              {HOME_DESIGNS.map((design) => (
                <label key={design} className="design-vote-choice">
                  <input
                    checked={choice === design}
                    name="design"
                    onChange={() => setChoice(design)}
                    type="radio"
                    value={design}
                  />
                  <span>{labels[design]}</span>
                </label>
              ))}
            </fieldset>

            <label className="design-vote-field">
              <span>Your name</span>
              <input
                autoComplete="name"
                maxLength={80}
                name="name"
                pattern=".*\S.*"
                required
                title="Please enter your name."
                type="text"
              />
            </label>
            <label className="design-vote-field">
              <span>What would you change? (optional)</span>
              <textarea maxLength={1000} name="comment" rows={3} />
            </label>

            {status === 'error' ? (
              <p className="design-vote-error" role="alert">
                Your vote could not be sent. Please try again, or text your choice instead.
              </p>
            ) : null}

            <div className="design-vote-actions">
              <button
                className="design-vote-cancel"
                onClick={() => dialogRef.current?.close()}
                type="button"
              >
                Cancel
              </button>
              <button
                className="ink-button ink-button-primary"
                disabled={status === 'sending'}
                type="submit"
              >
                {status === 'sending' ? 'Sending…' : saved ? 'Change my vote' : 'Send my vote'}
              </button>
            </div>
          </form>
        )}
      </dialog>
    </>
  )
}
