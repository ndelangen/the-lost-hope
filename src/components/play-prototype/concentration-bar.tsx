import { Focus } from 'lucide-react'

import { signed } from '#/lib/stat-block'
import { cn } from '#/lib/utils'

import { PlayButton } from './controls'
import { Term, TermNote } from './terms'
import { TONES, TONE_TEXT } from './tones'

/**
 * The spell you are concentrating on, under your hit points on every tab. After damage it asks
 * for the Constitution save: you roll, and tell it whether you kept the spell.
 */
export function ConcentrationBar({
  spell,
  check,
  conSave,
  onEnd,
  onKeep,
  onLose,
}: {
  spell: string
  /** Damage that still needs its saving throw. */
  check?: { damage: number; dc: number }
  conSave: number
  onEnd: () => void
  onKeep: () => void
  onLose: () => void
}) {
  return (
    <>
      <div
        className={cn(
          'flex min-h-12 items-center gap-2 rounded-[14px] border-2 py-1.5 pr-1.5 pl-3 text-sm',
          TONES.conc,
        )}
      >
        <Focus aria-hidden className={cn('size-5 shrink-0', TONE_TEXT.conc)} />
        <span className="min-w-0 flex-1">
          <Term at="conc" term="conc">
            Concentrating
          </Term>{' '}
          on <b>{spell}</b>
        </span>
        {check ? null : (
          <PlayButton size="sm" variant="plain" onClick={onEnd}>
            End it
          </PlayButton>
        )}
      </div>
      <TermNote at="conc" />
      {check ? (
        <div role="alert" className={cn('grid gap-2.5 rounded-2xl border-2 p-2.5', TONES.conc)}>
          <p>
            You took {check.damage} damage. Roll a d20 and add {signed(conSave)} (Constitution
            save). Did you get <b>{check.dc} or higher</b>?
          </p>
          <div className="grid grid-cols-2 gap-2">
            <PlayButton onClick={onKeep}>Yes, I kept it</PlayButton>
            <PlayButton onClick={onLose}>No, it ended</PlayButton>
          </div>
        </div>
      ) : null}
    </>
  )
}
