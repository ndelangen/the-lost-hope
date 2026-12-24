import { Skull } from 'lucide-react'

import { cn } from '#/lib/utils'

import { TONE_TEXT } from './tones'

const TONE_BORDER = 'border-red-400/55'

/** Damage as you take it: whole, or halved and rounded down. */
export const damageTaken = (amount: number, half: boolean) =>
  half ? Math.floor(amount / 2) : amount

/**
 * What matters about a hit before you confirm it: whether you take half, whether it kills, and at
 * 0 HP whether it is critical.
 */
export function DamageNotes({
  amount,
  half,
  onHalf,
  resists,
  atZero,
  fatal,
  critical,
  onCritical,
}: {
  /** The damage typed, before halving. */
  amount: number
  half: boolean
  onHalf: (half: boolean) => void
  /** What you take half of, in words: "Poison", "all damage (Petrified)". */
  resists: readonly string[]
  atZero: boolean
  /** The damage typed kills outright. */
  fatal: boolean
  critical: boolean
  onCritical: (critical: boolean) => void
}) {
  return (
    <>
      <button
        type="button"
        aria-pressed={half}
        onClick={() => onHalf(!half)}
        className={cn(
          'text-foreground flex min-h-11 cursor-pointer items-center gap-2.5 rounded-xl border-2 px-3 py-1 text-left text-sm',
          half && ['bg-red-400/10', TONE_BORDER],
        )}
      >
        <b className="text-lg leading-none">½</b>
        <span className="min-w-0 flex-1 leading-tight">
          <b>
            {half
              ? amount
                ? `Half: ${amount} becomes ${damageTaken(amount, true)}`
                : 'Half damage is on'
              : 'I take half'}
          </b>
          <span className="text-muted-foreground block text-[13px]">
            {resists.length
              ? `You resist ${resists.join(', ')}.`
              : 'A save you made, or resistance.'}
          </span>
        </span>
      </button>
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
