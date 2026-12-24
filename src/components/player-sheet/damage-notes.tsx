import { Skull } from 'lucide-react'

import { TONE_TEXT } from './tones'

/** What matters about a hit before you confirm it: whether it kills, and at 0 HP whether it is critical. */
export function DamageNotes({
  atZero,
  fatal,
  critical,
  onCritical,
}: {
  atZero: boolean
  /** The damage typed kills outright. */
  fatal: boolean
  critical: boolean
  onCritical: (critical: boolean) => void
}) {
  return (
    <>
      {atZero ? (
        <label className="text-foreground flex min-h-11 cursor-pointer items-center gap-2.5 rounded-xl border px-3 text-sm font-semibold">
          <input
            type="checkbox"
            className="size-5 shrink-0"
            checked={critical}
            onChange={(event) => onCritical(event.target.checked)}
          />
          Critical hit: two failed death saves. A hit from within 5 ft. always is one.
        </label>
      ) : null}
      {fatal ? (
        <output className="text-foreground flex items-center gap-2 text-sm font-semibold">
          <Skull aria-hidden className={`size-5 shrink-0 ${TONE_TEXT.hurt}`} />
          This damage kills you outright, without death saves.
        </output>
      ) : null}
    </>
  )
}
