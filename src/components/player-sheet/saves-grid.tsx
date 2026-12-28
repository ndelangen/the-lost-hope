import { memo, useRef } from 'react'

import type { Sheet } from '#/lib/player-sheet-build'
import { rollNotes, bonusNow, type OnYou } from '#/lib/player-sheet-rolls'
import { signed } from '#/lib/stat-block'
import { cn } from '#/lib/utils'

import { Hint } from './layout'
import { tick, useTurnedOn } from './motion'
import { RollNotes } from './roll-notes'
import { Term, TermNote } from './terms'
import { TONE_TEXT } from './tones'

/**
 * Your six saving throws as they are right now: what you add, the ones you are trained in
 * outlined, and what the things on you do to each.
 */
export const SavesGrid = memo(function SavesGrid({
  saves,
  on,
}: {
  saves: Sheet['saves']
  on: Pick<OnYou, 'effects' | 'exhaustion'>
}) {
  const rows = saves.map((save) => {
    const notes = rollNotes(on, { kind: 'save', ability: save.id, aura: save.aura })
    return { ...save, notes, now: bonusNow(save.bonus, notes) }
  })
  // One line per effect, however many saves it touches.
  const notes = [
    ...new Map(
      rows.flatMap((row) => row.notes).map((note) => [`${note.from}:${note.short}`, note]),
    ).values(),
  ]
  const cells = useRef<HTMLDivElement>(null)
  // The saves something on you starts to change turn amber together, and tick.
  useTurnedOn(
    rows.map((save) => save.notes.length > 0),
    (index) => tick(cells.current?.children[index]?.querySelector('b')),
  )
  return (
    <>
      <div ref={cells} className="grid grid-cols-6 gap-[5px]">
        {rows.map((save) => {
          const fails = save.notes.some((note) => note.fails)
          return (
            <div
              key={save.id}
              className={cn(
                'bg-card grid place-items-center rounded-xl border py-1',
                save.proficient && 'border-primary',
                save.notes.length > 0 && 'border-amber-400/70',
              )}
            >
              <span className="text-muted-foreground text-[11px] font-bold uppercase">
                {save.label}
              </span>
              <b
                className={cn('text-[17px] tabular-nums', save.notes.length > 0 && TONE_TEXT.cond)}
              >
                {fails ? 'fail' : signed(save.now)}
              </b>
            </div>
          )
        })}
      </div>
      <RollNotes notes={notes} />
      <Hint>
        Add this to your d20 when the DM asks for a{' '}
        <Term at="saves" term="save">
          save
        </Term>
        .
      </Hint>
      <TermNote at="saves" />
    </>
  )
})
