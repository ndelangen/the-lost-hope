import { Sparkle } from 'lucide-react'

import { cn } from '#/lib/utils'

import { TONE_TEXT } from './tones'

/**
 * Your spell slots at a glance, where spells are cast away from the Spells tab. Read-only: the
 * Spells tab is where a miscount gets fixed.
 */
export function SlotStrip({
  slots,
}: {
  slots: readonly { level: number; left: number; max: number }[]
}) {
  return (
    <p className="text-muted-foreground flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px]">
      <span className="inline-flex items-center gap-1 font-bold">
        <Sparkle aria-hidden className={cn('size-4', TONE_TEXT.slot)} /> Slots left
      </span>
      {slots.map(({ level, left, max }) => (
        <span
          key={level}
          aria-label={`Level ${level}: ${left} of ${max} left`}
          className="inline-flex items-center gap-1 tabular-nums"
        >
          Level {level}
          <span aria-hidden className="inline-flex gap-[3px]">
            {Array.from({ length: max }, (_, index) => (
              <i
                // oxlint-disable-next-line react/no-array-index-key -- dots are positional
                key={index}
                className={cn(
                  'border-input block size-3 rounded-full border-[1.5px] border-dashed',
                  index < left && 'border-solid border-indigo-400 bg-indigo-400',
                )}
              />
            ))}
          </span>
        </span>
      ))}
    </p>
  )
}
