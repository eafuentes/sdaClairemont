import Image from 'next/image'
import Link from 'next/link'

import { type DeckTile, SwipeDeck } from '@/components/immersive/swipe-deck'
import { coreValues } from '@/content/direction'

const VALUE_TILES: readonly DeckTile[] = coreValues.map((value) => ({
  href: '/about#values',
  title: value.name,
  body: value.line,
  note: value.detail,
  hint: 'More about our values',
  surface: { kind: 'photo', image: { src: value.photo.src }, position: value.photo.position },
}))

/**
 * The three core values as paper (Ink & Brush, Poster, Harbor).
 *
 * On a phone, the same swipe deck as the "start here" cards: one value per card,
 * its photograph full bleed and its words over it, swiped or Next-ed through. One
 * gesture for the whole phone site, and three values fit one screen at a time.
 *
 * On desktop each value gets a large sheet of its own: the photograph on one side,
 * the name, short line and the guide's full line on the other. The sheets stack as
 * you scroll (CSS sticky): the next slides up over the last, whose edge stays in
 * view, so the desktop turns the same pages the phone swipes.
 */
export function ValuesDeck() {
  return (
    <>
      <SwipeDeck className="values-swipe" noun="value" tiles={VALUE_TILES} />

      <ol className="values-sheets">
        {coreValues.map((value, index) => (
          <li key={value.name} className="values-sheet">
            <div className="values-sheet-photo">
              <Image
                alt={value.photo.alt}
                className="object-cover"
                fill
                sizes="(min-width: 1024px) 40rem, 1px"
                src={value.photo.src}
                style={{ objectPosition: value.photo.position }}
              />
            </div>
            <div className="values-sheet-words">
              <p className="values-sheet-index">
                {String(index + 1).padStart(2, '0')}
                <span aria-hidden="true"> / {String(coreValues.length).padStart(2, '0')}</span>
              </p>
              <h3 className="values-sheet-name">{value.name}</h3>
              <p className="values-sheet-line">{value.line}</p>
              <p className="values-sheet-detail">{value.detail}</p>
            </div>
          </li>
        ))}
      </ol>
      <Link className="values-sheets-more" href="/about#values">
        More about our values <span aria-hidden="true">→</span>
      </Link>
    </>
  )
}
