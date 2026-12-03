import Image from 'next/image'

import { Eyebrow } from '@/components/ui/eyebrow'
import { coreValues, valuesBanner, valuesClose } from '@/content/direction'

/**
 * The three core values in full, where the homepage's "More about our values" lands
 * (`/about#values`). The homepage carries the names and short lines; here each value
 * also has the full line from the 2026 Leadership Alignment Guide.
 */
export function AboutValues() {
  return (
    <section
      aria-labelledby="about-values-heading"
      className="mt-16 scroll-mt-28 border-t border-rule pt-16"
      id="values"
    >
      <Eyebrow>Our values</Eyebrow>
      <h2 className="mt-5 font-display text-display-2 text-ink" id="about-values-heading">
        Our three core values
      </h2>
      <p className="mt-5 max-w-measure font-sans text-body-lg text-ink-soft">
        Through our leadership process, we identified three values that describe the culture we want
        to intentionally develop at Clairemont.
      </p>

      <ol className="mt-12 grid gap-12 md:grid-cols-3 md:gap-8">
        {coreValues.map((value, index) => (
          <li key={value.name}>
            <div className="relative aspect-[4/3] overflow-hidden bg-paper-deep">
              <Image
                alt={value.photo.alt}
                className="object-cover"
                fill
                sizes="(min-width: 768px) 30vw, 100vw"
                src={value.photo.src}
                style={{ objectPosition: value.photo.position }}
              />
            </div>
            <p className="mt-5 font-sans text-eyebrow text-dawn uppercase">
              {String(index + 1).padStart(2, '0')}
            </p>
            <h3 className="mt-2 font-display text-heading-2 text-ink">{value.name}</h3>
            <p className="mt-3 font-sans text-body font-medium text-ink">{value.line}</p>
            <p className="mt-3 font-serif text-body text-ink-soft italic">{value.detail}</p>
          </li>
        ))}
      </ol>

      <p className="mt-12 font-sans text-body-sm text-ink-muted uppercase">{valuesBanner}</p>
      <p className="mt-3 font-serif text-heading-3 text-ink italic">{valuesClose}</p>
    </section>
  )
}
