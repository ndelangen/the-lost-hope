import { Minus, Plus, TriangleAlert, X } from 'lucide-react'
import { useMemo, useRef, type ReactNode } from 'react'

import { RuleExplanation } from '#/components/rule-term'
import { MAX_EXHAUSTION, type PlayEffect } from '#/lib/player-sheet'
import type { LastingEffect } from '#/lib/player-sheet-build'
import { arrivals } from '#/lib/player-sheet-motion'
import { ruleRef } from '#/lib/rules'
import { cn } from '#/lib/utils'

import { PlayButton, Tag } from './controls'
import { useHelp } from './help'
import { CompactRow, Hint, Inline, RowList, SheetSection } from './layout'
import { land } from './moments'
import { useChange, wash } from './motion'
import { TONE_TEXT } from './tones'

const LEAD = (
  <span
    aria-hidden
    className="grid size-7 shrink-0 place-items-center rounded-lg border border-amber-400/55 bg-amber-400/15"
  >
    <TriangleAlert className={cn('size-[18px]', TONE_TEXT.cond)} />
  </span>
)

/**
 * "On you right now": the conditions and effects on the character, your exhaustion, and what the
 * campaign left on you for good. Each is one line that opens what it does and a button to end it, the DM's too;
 * what an effect asks of you every turn stays visible under its line. A new one lands on the
 * list with an amber wash, whoever put it there.
 */
export function EffectsSection({
  effects,
  exhaustion,
  lasting,
  conditions,
  open,
  onOpen,
  describeEffect,
  standing,
  onEnd,
  onAdd,
  onExhaustion,
}: {
  effects: readonly PlayEffect[]
  exhaustion: number
  lasting: readonly LastingEffect[]
  /** The conditions a player can mark on themselves. */
  conditions: readonly { key: string; name: string }[]
  open: string | undefined
  onOpen: (id: string) => void
  /** What an effect does, from wherever it came from. */
  describeEffect: (effect: PlayEffect) => ReactNode
  /** What an effect asks of you on each of your turns. */
  standing: (effect: PlayEffect) => readonly string[]
  onEnd: (effect: PlayEffect) => void
  onAdd: (condition: { key: string; name: string }) => void
  /** One level of exhaustion more or less. */
  onExhaustion: (by: 1 | -1) => void
}) {
  const help = useHelp()
  const have = new Set(effects.map((effect) => effect.name))
  const none = !effects.length && !exhaustion && !lasting.length
  const list = useRef<HTMLUListElement>(null)
  // Exhaustion stands after the effects, as a row of its own.
  const rows = useMemo(
    () => [...effects.map((effect) => effect.id), ...(exhaustion > 0 ? ['exhaustion'] : [])],
    [effects, exhaustion],
  )
  useChange(rows, (before, now) => {
    for (const index of arrivals(before, now)) {
      const row = list.current?.children[index]
      land(row)
      wash(row, 'cond')
    }
  })
  return (
    <SheetSection
      title={
        <>
          <TriangleAlert aria-hidden className={TONE_TEXT.cond} /> On you right now
        </>
      }
    >
      {none ? (
        <Hint>Nothing. Effects your DM puts on you show up here by themselves.</Hint>
      ) : (
        <RowList ref={list}>
          {effects.map((effect) => {
            const id = `effect:${effect.id}:info`
            const lines = standing(effect)
            return (
              <CompactRow
                key={effect.id}
                lead={LEAD}
                name={effect.name}
                open={open === id}
                onToggle={() => onOpen(id)}
                right={
                  <>
                    <span className="text-muted-foreground max-w-[38%] shrink truncate text-xs">
                      {effect.duration}
                    </span>
                    <Tag
                      className={cn(effect.by === 'dm' && ['border-amber-400/50', TONE_TEXT.cond])}
                    >
                      {effect.by === 'dm' ? 'DM' : 'you'}
                    </Tag>
                  </>
                }
                below={
                  lines.length ? (
                    <p
                      className={cn('px-2 pb-1.5 pl-11 text-[13px] font-semibold', TONE_TEXT.cond)}
                    >
                      {lines.join(' ')}
                    </p>
                  ) : null
                }
              >
                <Inline>
                  {effect.text ? <p>{effect.text}</p> : null}
                  {describeEffect(effect)}
                  <p className="text-sm">
                    Lasts <b>{effect.duration}</b>.{' '}
                    {effect.by === 'dm' ? 'From your DM.' : 'Added by you.'}
                  </p>
                  <div>
                    <PlayButton size="sm" onClick={() => onEnd(effect)}>
                      <X aria-hidden /> This ended
                    </PlayButton>
                  </div>
                </Inline>
              </CompactRow>
            )
          })}
          {exhaustion > 0 ? (
            <CompactRow
              lead={LEAD}
              name={`Exhaustion ${exhaustion}`}
              open={open === 'effect:exhaustion'}
              onToggle={() => onOpen('effect:exhaustion')}
              right={
                <span className={cn('shrink-0 text-xs font-bold tabular-nums', TONE_TEXT.cond)}>
                  −{2 * exhaustion} to d20s · −{5 * exhaustion} ft.
                </span>
              }
            >
              <Inline>
                {help ? <RuleExplanation rule={ruleRef('exhaustion')} /> : null}
                <p className="text-sm">
                  Already worked into the numbers on your sheet. A long rest takes one level off.
                  {exhaustion >= MAX_EXHAUSTION ? <b> At level 6 you die.</b> : null}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  <PlayButton size="sm" onClick={() => onExhaustion(-1)}>
                    <Minus aria-hidden /> One level less
                  </PlayButton>
                  <PlayButton
                    size="sm"
                    disabled={exhaustion >= MAX_EXHAUSTION}
                    onClick={() => onExhaustion(1)}
                  >
                    <Plus aria-hidden /> One level more
                  </PlayButton>
                </div>
              </Inline>
            </CompactRow>
          ) : null}
          {lasting.map((effect) => {
            const id = `effect:lasting:${effect.slug}`
            return (
              <CompactRow
                key={effect.slug}
                lead={LEAD}
                name={effect.name}
                open={open === id}
                onToggle={() => onOpen(id)}
                right={<Tag>lasting</Tag>}
              >
                <Inline>
                  <p>{effect.text}</p>
                  {effect.triggers.map((trigger) => (
                    <p key={trigger.on} className="text-sm">
                      <b>Reminds you when it matters:</b> {trigger.text}
                    </p>
                  ))}
                  <Hint>From the campaign. Your DM keeps track of when it ends.</Hint>
                </Inline>
              </CompactRow>
            )
          })}
        </RowList>
      )}
      <PlayButton
        block
        size="sm"
        aria-expanded={open === 'effect:add'}
        onClick={() => onOpen('effect:add')}
      >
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
                  'bg-card min-h-11 cursor-pointer rounded-xl border-2 px-2.5 py-1 text-left text-sm font-semibold disabled:cursor-default disabled:opacity-40',
                  have.has(condition.name) && 'border-amber-400 bg-amber-400/15',
                )}
              >
                {condition.name}
              </button>
            ))}
            <button
              type="button"
              disabled={exhaustion >= MAX_EXHAUSTION}
              onClick={() => onExhaustion(1)}
              className={cn(
                'bg-card min-h-11 cursor-pointer rounded-xl border-2 px-2.5 py-1 text-left text-sm font-semibold disabled:cursor-default disabled:opacity-40',
                exhaustion > 0 && 'border-amber-400 bg-amber-400/15',
              )}
            >
              {exhaustion ? `Exhaustion ${exhaustion}: one more` : 'Exhaustion'}
            </button>
          </div>
        </Inline>
      ) : null}
    </SheetSection>
  )
}
