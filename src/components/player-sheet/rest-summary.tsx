import { ArrowRight, BedDouble } from 'lucide-react'

import type { RestLine } from '#/lib/player-sheet-rest'

import { PlayButton } from './controls'
import { ENTER } from './motion'
import { TONE_TEXT } from './tones'

/**
 * What the rest just finished changed, line by line, until the player has read it. The lines
 * come in one after the other.
 */
export function RestSummary({
  rest,
  lines,
  onClose,
}: {
  rest: 'short' | 'long'
  lines: readonly RestLine[]
  onClose: () => void
}) {
  return (
    <section
      aria-label={`What your ${rest} rest changed`}
      ref={ENTER.card}
      className="bg-card grid gap-2 rounded-2xl border-2 border-emerald-400 p-3 md:col-span-2"
    >
      <div className="flex items-center gap-2">
        <BedDouble aria-hidden className={`size-5 shrink-0 ${TONE_TEXT.heal}`} />
        <h2 className="min-w-0 flex-1 text-[15px] leading-tight font-extrabold">
          {lines.length ? `Your ${rest} rest changed this` : `Your ${rest} rest is done`}
        </h2>
        <PlayButton size="sm" variant="plain" onClick={onClose}>
          Got it
        </PlayButton>
      </div>
      {lines.length ? (
        <dl ref={ENTER.lines} className="divide-border m-0 grid divide-y text-[15px]">
          {lines.map(({ name, from, to }) => (
            <div key={name} className="flex items-baseline gap-2 py-1">
              <dt className="min-w-0 flex-1">{name}</dt>
              <dd className="m-0 flex items-center gap-1.5 tabular-nums">
                <span className="text-muted-foreground">{from}</span>
                <ArrowRight aria-label="to" className="text-muted-foreground size-3.5" />
                <b>{to}</b>
              </dd>
            </div>
          ))}
        </dl>
      ) : (
        <p className="text-sm">Nothing was waiting to come back.</p>
      )}
    </section>
  )
}
