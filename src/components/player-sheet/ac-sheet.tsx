import { Plus, X } from 'lucide-react'

import type { PlayEffect } from '#/lib/player-sheet'
import type { AcPart } from '#/lib/player-sheet-rolls'
import { signed } from '#/lib/stat-block'
import { cn } from '#/lib/utils'

import { BottomSheet } from './bottom-sheet'
import { PlayButton } from './controls'
import { Hint } from './layout'
import { TONE_TEXT } from './tones'

/**
 * What makes up your AC: your armour, each spell on you with a button to end it, and the spells a
 * friend or an enemy can put on you.
 */
export function AcSheet({
  ac,
  normal,
  armor,
  parts,
  spells,
  onEnd,
  onAdd,
  onClose,
}: {
  ac: number
  /** AC without any spell on you. */
  normal: number
  armor?: string
  parts: readonly AcPart[]
  /** The spells that change AC and are not on you. */
  spells: readonly { key: string; name: string; duration: string }[]
  onEnd: (effect: PlayEffect) => void
  onAdd: (spell: { key: string; name: string; duration: string }) => void
  onClose: () => void
}) {
  return (
    <BottomSheet label="Armour Class" onClose={onClose}>
      <div className="flex items-center gap-2 px-1">
        <b
          className={cn(
            'text-[30px] leading-none font-extrabold tabular-nums',
            ac !== normal && TONE_TEXT.cond,
          )}
        >
          {ac}
        </b>
        <span className="text-muted-foreground">Armour Class</span>
        <button
          type="button"
          onClick={onClose}
          className="text-muted-foreground ml-auto min-h-11 cursor-pointer px-2 text-[13px] font-semibold"
        >
          Close
        </button>
      </div>
      <ul className="bg-card divide-border m-0 list-none divide-y rounded-2xl border p-0">
        <li className="flex min-h-12 items-center gap-2 px-3 py-1.5">
          <span className="min-w-0 flex-1">
            <b>Normal</b>
            {armor ? (
              <span className="text-muted-foreground block text-[13px]">{armor}</span>
            ) : null}
          </span>
          <b className="tabular-nums">{normal}</b>
        </li>
        {parts.map(({ effect, by }) => (
          <li key={effect.id} className="flex min-h-14 items-center gap-2 px-3 py-1.5">
            <span className="min-w-0 flex-1">
              <b>{effect.name}</b>
              <span className="text-muted-foreground block text-[13px]">{effect.duration}</span>
            </span>
            <b className={cn('tabular-nums', TONE_TEXT.cond)}>{by ? signed(by) : 'no change'}</b>
            <PlayButton size="sm" aria-label={`${effect.name} ended`} onClick={() => onEnd(effect)}>
              <X aria-hidden /> Ended
            </PlayButton>
          </li>
        ))}
      </ul>
      {spells.length ? (
        <>
          <Hint>Did someone cast one of these on you? Your own go on when you cast them.</Hint>
          <div className="grid grid-cols-2 gap-1.5">
            {spells.map((spell) => (
              <PlayButton
                key={spell.key}
                size="sm"
                className="justify-start"
                onClick={() => onAdd(spell)}
              >
                <Plus aria-hidden /> {spell.name}
              </PlayButton>
            ))}
          </div>
        </>
      ) : null}
    </BottomSheet>
  )
}
