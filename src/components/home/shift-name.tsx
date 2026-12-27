import Image from 'next/image'

import { cn } from '@/lib/utils'

/** What the name sits on, which decides the colourway of its first letter. */
export type ShiftTone = 'light' | 'navy' | 'red'

const LETTER = {
  light: 'letter',
  navy: 'letter-on-navy',
  red: 'letter-on-red',
} as const

/**
 * A DiscipleSHIFT name with its mark as the first letter: the R of RelationSHIFT is
 * the R mark, and so on for F, D and L. This is the kit's "integrated wordmark"
 * (09_Reference/DiscipleSHIFT_Lockup_Reference.png), built from the supplied marks,
 * cropped to the letter; on navy or red the colour that would vanish turns white.
 *
 * `display` sets the rest in the DiscipleSHIFT lettering, for a headline; otherwise
 * it is Arial bold, as in the lockup. Either way "SHIFT" takes the accent colour,
 * and a screen reader hears the name once, plainly.
 */
export function ShiftName({
  shift,
  tone = 'light',
  display = false,
  className,
}: {
  /** As written in the kit, e.g. "RelationSHIFT". */
  shift: string
  tone?: ShiftTone
  display?: boolean
  className?: string
}) {
  const slug = shift.toLowerCase()
  const middle = shift.slice(1, -'SHIFT'.length)

  return (
    <span className={cn('pw-shift', display && 'pw-shift-display', className)} data-tone={tone}>
      <span className="sr-only">{shift}</span>
      <span aria-hidden="true" className="pw-shift-word">
        <Image
          alt=""
          className="pw-shift-letter"
          height={64}
          // A few hundred bytes each; never let a name appear without its first letter.
          loading="eager"
          src={`/images/discipleshift/${LETTER[tone]}-${slug}.svg`}
          unoptimized
          width={64}
        />
        {middle}
        <span className="pw-shift-accent">SHIFT</span>
      </span>
    </span>
  )
}
