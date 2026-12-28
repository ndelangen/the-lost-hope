import { Focus } from 'lucide-react'
import { memo, useRef } from 'react'

import { ContentRenderer } from '#/components/content-renderer'
import type { PlayState } from '#/lib/player-sheet'
import type { SheetSpell } from '#/lib/player-sheet-build'
import { DURATION, EASE } from '#/lib/player-sheet-motion'
import type { RollNote } from '#/lib/player-sheet-rolls'
import { signed } from '#/lib/stat-block'
import { cn } from '#/lib/utils'

import { PlayButton } from './controls'
import { Rule } from './help'
import { Hint } from './layout'
import { endFocus } from './moments'
import { ENTER, play, useChange } from './motion'
import { RollNotes } from './roll-notes'
import { CONCENTRATION_ID } from './tab-props'
import { TONES, TONE_TEXT } from './tones'

/**
 * Concentration as its own part of the sheet: the spell you are holding, how long it lasts and
 * what it does, the saving throw that keeps it when you take damage, and the button that lets it
 * go. After damage it asks whether you made the save.
 *
 * A ring round its mark shows the hold: it closes when you start, stands open while a save is
 * asked for, snaps shut when you keep the spell and flies apart when you lose it.
 */
export const ConcentrationSection = memo(function ConcentrationSection({
  spell,
  checks: [check, ...later],
  conSave,
  notes,
  onStop,
  onKeep,
  onLose,
}: {
  /** The spell being held, or nothing when you hold none. */
  spell: SheetSpell | undefined
  /** Each hit that still needs its saving throw, oldest first. */
  checks: NonNullable<PlayState['concentrationChecks']>
  /** What you add to the Constitution save right now. */
  conSave: number
  /** What the things on you do to that save. */
  notes: readonly RollNote[]
  onStop: () => void
  onKeep: () => void
  onLose: () => void
}) {
  const mark = useRef<SVGSVGElement>(null)
  const ring = useRef<HTMLElement>(null)
  // Letting go yourself is quieter than losing it.
  const letGo = useRef(false)
  useChange(spell?.key, (_, now) => {
    // The ring closes round the mark as you start to hold a spell, not when the sheet loads
    // with one held.
    if (now)
      play(
        ring.current,
        {
          full: [{ offset: 0, opacity: 0, transform: 'scale(1.9)' }],
          calm: [{ offset: 0, opacity: 0 }],
        },
        { duration: DURATION.settle, easing: EASE.thunk },
      )
    else endFocus(mark.current, !letGo.current)
    letGo.current = false
  })
  if (!spell)
    return (
      <p
        id={CONCENTRATION_ID}
        className="text-muted-foreground flex scroll-mt-52 items-center gap-2 rounded-xl border border-dashed px-3 py-2 text-sm md:col-span-2"
      >
        <Focus ref={mark} aria-hidden className="size-4 shrink-0" />
        <span>
          Not <Rule rule="concentration">concentrating</Rule> on a spell.
        </span>
      </p>
    )
  return (
    <section
      id={CONCENTRATION_ID}
      aria-label="Concentration"
      className={cn('grid scroll-mt-52 gap-2 rounded-2xl border-2 p-3 md:col-span-2', TONES.conc)}
    >
      <div className="flex items-center gap-2.5">
        <span className={cn('relative mx-0.5 grid shrink-0', TONE_TEXT.conc)}>
          <Focus aria-hidden className="size-5" />
          {/* Another spell is another hold: its ring closes anew. */}
          <i
            key={spell.key}
            ref={ring}
            aria-hidden
            data-gap={check ? '' : undefined}
            className="sheet-ring"
          />
        </span>
        <h2 className="min-w-0 flex-1 leading-tight">
          <span className={cn('block text-xs font-bold tracking-wider uppercase', TONE_TEXT.conc)}>
            <Rule rule="concentration">Concentrating on</Rule>
          </span>
          <b className="text-[17px]">{spell.name}</b>
        </h2>
        <span className="text-muted-foreground shrink-0 text-right text-[13px] font-semibold">
          {spell.entry.duration.replace(/^Concentration,\s*/i, '')}
        </span>
      </div>
      <ContentRenderer content={spell.entry.text.slice(0, 1)} className="text-[15px]" />
      {check ? (
        <div
          role="alert"
          ref={ENTER.open}
          className="bg-background/70 grid gap-2 rounded-xl border-2 border-purple-400 p-2.5"
        >
          <p>
            You took <b>{check.damage}</b> damage. Roll a d20 and add{' '}
            <b className="tabular-nums">{signed(conSave)}</b> (Constitution save). Did you get{' '}
            <b>{check.dc} or higher</b>?
          </p>
          {later.length ? (
            <Hint>
              {later.length === 1 ? 'One more save follows' : `${later.length} more saves follow`}:
              every hit needs its own.
            </Hint>
          ) : null}
          <RollNotes notes={notes} />
          <div className="grid grid-cols-2 gap-2">
            <PlayButton size="sm" onClick={onKeep}>
              Yes, I kept it
            </PlayButton>
            <PlayButton size="sm" onClick={onLose}>
              No, it ended
            </PlayButton>
          </div>
        </div>
      ) : (
        <>
          <p className="text-sm">
            <b>When you take damage:</b> Constitution save, d20{' '}
            <b className="tabular-nums">{signed(conSave)}</b>, against DC 10 or half the damage,
            whichever is higher. The sheet asks you when it happens.
          </p>
          <RollNotes notes={notes} />
          <Hint>
            It also ends when you cast another concentration spell, drop to 0 HP, or can’t act
            (Stunned, for example).
          </Hint>
          <div>
            <PlayButton
              size="sm"
              onClick={() => {
                letGo.current = true
                onStop()
              }}
            >
              Stop concentrating
            </PlayButton>
          </div>
        </>
      )}
    </section>
  )
})
