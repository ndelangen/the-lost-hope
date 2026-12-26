import { Eye, EyeOff, Heart, LinkBroken, Skull } from 'lucide-react'
import { useRef, type ReactNode } from 'react'

import type { DeathRoll } from '#/lib/player-sheet'
import { cn } from '#/lib/utils'

import { PlayButton } from './controls'
import { Hint } from './layout'
import { land, stamp } from './moments'
import { useChange } from './motion'
import { Term, TermNote } from './terms'
import { TONE_TEXT } from './tones'

const TITLE = 'flex items-center gap-2 text-lg font-extrabold [&_svg]:size-5'

/**
 * Dying, stable or dead: it shows by itself at 0 HP, on every tab, and lands with weight when you
 * drop. The player rolls the death save and taps what the die showed.
 */
export function StatusBanner({
  dying,
  stable,
  dead,
  dropToOne,
  showSaves,
  onShowSaves,
  onRoll,
  onDropToOne,
  onUndoDeath,
}: {
  dying?: { successes: number; failures: number }
  stable: boolean
  dead: boolean
  /** The feature that keeps you at 1 HP instead, while it has a use left. */
  dropToOne?: string
  /** Whether the successes and failures so far are on show. */
  showSaves: boolean
  onShowSaves: (show: boolean) => void
  onRoll: (roll: DeathRoll) => void
  onDropToOne: () => void
  onUndoDeath: () => void
}) {
  const banner = useRef<HTMLDivElement>(null)
  const life = dead ? 'dead' : stable ? 'stable' : dying ? 'dying' : 'up'
  // Dropping and dying come down hard; becoming stable, or a death taken back, only settles.
  useChange(life, (before, now) => {
    if (now !== 'up') land(banner.current, before === 'up' || now === 'dead')
  })
  const frame = (card: ReactNode) => (
    <div ref={banner} className="grid gap-2.5 md:col-span-2">
      {card}
    </div>
  )
  if (dead)
    return frame(
      <div className="bg-muted grid gap-2.5 rounded-2xl border-2 p-3.5">
        <h2 className={TITLE}>
          <Skull aria-hidden /> You died
        </h2>
        <div>
          <PlayButton onClick={onUndoDeath}>That was a mistake</PlayButton>
        </div>
      </div>,
    )
  if (stable)
    return frame(
      <div className="grid gap-2.5 rounded-2xl border-2 border-emerald-400/55 bg-emerald-400/10 p-3.5">
        <h2 className={TITLE}>
          <Heart aria-hidden /> You’re{' '}
          <Term at="dying" term="stable">
            stable
          </Term>
        </h2>
        <p>
          You’re unconscious at 0 HP, with no more rolls to make. Any healing wakes you: tap your HP
          above.
        </p>
        <TermNote at="dying" />
      </div>,
    )
  if (!dying) return null
  return frame(
    <div
      role="alert"
      className="grid gap-2.5 rounded-2xl border-2 border-red-400/55 bg-red-400/10 p-3.5"
    >
      <h2 className={cn(TITLE, TONE_TEXT.hurt)}>
        <Skull aria-hidden /> You’re dying
      </h2>
      <p>
        At the start of each of your turns, roll a d20: a{' '}
        <Term at="dying" term="death">
          death save
        </Term>
        . What did it show?
      </p>
      <TermNote at="dying" />
      <div className="flex items-center justify-between gap-2">
        {showSaves ? (
          <div>
            <Tally
              label="Successes"
              count={dying.successes}
              fill="border-emerald-400 bg-emerald-400"
            />
            <Tally label="Failures" count={dying.failures} fill="border-red-400 bg-red-400" heavy />
          </div>
        ) : (
          <p className="text-sm font-semibold">Results hidden. They’re still counted.</p>
        )}
        <PlayButton
          size="sm"
          variant="plain"
          className="shrink-0"
          aria-label={showSaves ? 'Hide results' : 'Show results'}
          onClick={() => onShowSaves(!showSaves)}
        >
          {showSaves ? <EyeOff aria-hidden /> : <Eye aria-hidden />}
          {showSaves ? 'Hide' : 'Show'}
        </PlayButton>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <PlayButton tone="heal" onClick={() => onRoll('success')}>
          10 or higher
        </PlayButton>
        <PlayButton tone="hurt" onClick={() => onRoll('failure')}>
          9 or lower
        </PlayButton>
        <PlayButton tone="heal" onClick={() => onRoll('twenty')}>
          A 20: up with 1 HP
        </PlayButton>
        <PlayButton tone="hurt" onClick={() => onRoll('one')}>
          A 1: two failures
        </PlayButton>
      </div>
      {dropToOne ? (
        <PlayButton block onClick={onDropToOne}>
          <LinkBroken aria-hidden /> Use {dropToOne}: you’re at 1 HP instead
        </PlayButton>
      ) : null}
      <Hint>
        Three successes and you’re stable; three failures and you die. Damage counts as a failure.
        Any healing gets you back up: tap your HP above.
      </Hint>
    </div>,
  )
}

/** One kind of death save, counted in three pips. A new one is stamped on, a failure harder. */
function Tally({
  label,
  count,
  fill,
  heavy = false,
}: {
  label: string
  count: number
  fill: string
  heavy?: boolean
}) {
  const pips = useRef<HTMLSpanElement>(null)
  useChange(count, (before, now) => {
    for (let index = before; index < now; index += 1)
      stamp(pips.current?.querySelectorAll('i')[index], heavy)
  })
  return (
    <span
      ref={pips}
      aria-label={`${count} ${label.toLowerCase()}`}
      className="mr-3.5 inline-flex items-center gap-1.5 text-sm font-semibold"
    >
      {label}
      {[0, 1, 2].map((index) => (
        <i
          key={index}
          className={cn('block size-[18px] rounded-full border-2', index < count && fill)}
        />
      ))}
    </span>
  )
}
