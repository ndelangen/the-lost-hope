import { Plus, TriangleAlert, X } from 'lucide-react'
import type { ReactNode } from 'react'

import type { PlayEffect } from '#/lib/play-prototype'
import { endsOnYourTurn, whoEnds, type DesignOptions } from '#/lib/play-prototype-options'
import { cn } from '#/lib/utils'

import { PlayButton, Tag } from './controls'
import { DetailRow, Hint, Inline, RowList, SheetSection } from './layout'
import { TONE_TEXT } from './tones'

/**
 * "On you right now": the conditions and effects on the character, what each does, and who takes
 * it off. The design option says how much of the DM's effects the player may end.
 */
export function EffectsSection({
  effects,
  ending,
  conditions,
  open,
  onOpen,
  describeEffect,
  onEnd,
  onAdd,
}: {
  effects: readonly PlayEffect[]
  /** The design option: who ends an effect the DM put there. */
  ending: DesignOptions['effects']
  /** The conditions a player can mark on themselves. */
  conditions: readonly { key: string; name: string }[]
  open: string | undefined
  onOpen: (id: string) => void
  /** What an effect does, from wherever it came from. */
  describeEffect: (effect: PlayEffect) => ReactNode
  onEnd: (effect: PlayEffect) => void
  onAdd: (condition: { key: string; name: string }) => void
}) {
  const have = new Set(effects.map((effect) => effect.name))
  return (
    <SheetSection
      title={
        <>
          <TriangleAlert aria-hidden className={TONE_TEXT.cond} /> On you right now
        </>
      }
    >
      {effects.length ? (
        <RowList>
          {effects.map((effect) => {
            const id = `effect:${effect.id}:info`
            const yours = whoEnds(effect, ending) === 'you'
            return (
              <DetailRow
                key={effect.id}
                icon={<TriangleAlert aria-hidden className={TONE_TEXT.cond} />}
                name={effect.name}
                sub={yours ? effect.duration : `${effect.duration} · your DM ends it`}
                open={open === id}
                onToggle={() => onOpen(id)}
                right={
                  <Tag
                    className={cn(
                      'mr-1.5',
                      effect.by === 'dm' && ['border-amber-400/50', TONE_TEXT.cond],
                    )}
                  >
                    {effect.by === 'dm' ? 'from the DM' : 'added by you'}
                  </Tag>
                }
              >
                {open === id ? (
                  <Inline>
                    {describeEffect(effect)}
                    <Hint>Lasts {effect.duration}.</Hint>
                    {yours ? (
                      <>
                        {ending === 'timed' && effect.by === 'dm' ? (
                          <Hint>It runs out on your own turn, so you take it off.</Hint>
                        ) : null}
                        <div>
                          <PlayButton size="sm" onClick={() => onEnd(effect)}>
                            <X aria-hidden /> This ended
                          </PlayButton>
                        </div>
                      </>
                    ) : (
                      <p className="rounded-[10px] border border-amber-400/50 bg-amber-400/10 px-2.5 py-2 text-sm">
                        {ending === 'timed' && !endsOnYourTurn(effect)
                          ? 'Only your DM knows when this is over, so they take it off. '
                          : 'Your DM takes this off when it’s over. '}
                        It leaves your sheet by itself.
                      </p>
                    )}
                  </Inline>
                ) : null}
              </DetailRow>
            )
          })}
        </RowList>
      ) : (
        <Hint>Nothing. Effects your DM puts on you show up here by themselves.</Hint>
      )}
      <PlayButton block aria-expanded={open === 'effect:add'} onClick={() => onOpen('effect:add')}>
        <Plus aria-hidden /> Add a condition
      </PlayButton>
      {open === 'effect:add' ? (
        <Inline boxed>
          <Hint>Tap what happened to you. It stays until you tap “This ended”.</Hint>
          <div className="grid grid-cols-2 gap-1.5">
            {conditions.map((condition) => (
              <button
                key={condition.key}
                type="button"
                disabled={have.has(condition.name)}
                onClick={() => onAdd(condition)}
                className={cn(
                  'bg-card min-h-12 cursor-pointer rounded-xl border-2 px-2.5 py-1 text-left text-sm font-semibold disabled:cursor-default disabled:opacity-40',
                  have.has(condition.name) && 'border-amber-400 bg-amber-400/15',
                )}
              >
                {condition.name}
              </button>
            ))}
          </div>
        </Inline>
      ) : null}
    </SheetSection>
  )
}
