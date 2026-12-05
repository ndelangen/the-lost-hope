import { Minus, Plus, TriangleAlert, X } from 'lucide-react'
import type { ReactNode } from 'react'

import { RuleExplanation } from '#/components/rule-term'
import { MAX_EXHAUSTION, type PlayEffect } from '#/lib/play-prototype'
import { endsOnYourTurn, whoEnds, type DesignOptions } from '#/lib/play-prototype-options'
import type { LastingEffect } from '#/lib/play-prototype-sheet'
import { ruleRef } from '#/lib/rules'
import { cn } from '#/lib/utils'

import { PlayButton, RoundButton, Tag } from './controls'
import { useHelp } from './help'
import { CompactRow, Hint, Inline, RowList, SheetSection } from './layout'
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
 * campaign left on you for good. Each is one line that opens what it does and who takes it off;
 * what an effect asks of you every turn stays visible under its line.
 */
export function EffectsSection({
  effects,
  exhaustion,
  lasting,
  ending,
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
  /** The design option: who ends an effect the DM put there. */
  ending: DesignOptions['effects']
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
  /** One level of exhaustion more (1) or less (-1). */
  onExhaustion: (by: number) => void
}) {
  const help = useHelp()
  const have = new Set(effects.map((effect) => effect.name))
  const none = !effects.length && !exhaustion && !lasting.length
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
        <RowList>
          {effects.map((effect) => {
            const id = `effect:${effect.id}:info`
            const yours = whoEnds(effect, ending) === 'you'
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
                <div className="flex items-center gap-2">
                  <RoundButton aria-label="One level less" onClick={() => onExhaustion(-1)}>
                    <Minus aria-hidden />
                  </RoundButton>
                  <b className="min-w-[70px] text-center tabular-nums">Level {exhaustion}</b>
                  <RoundButton
                    aria-label="One level more"
                    disabled={exhaustion >= MAX_EXHAUSTION}
                    onClick={() => onExhaustion(1)}
                  >
                    <Plus aria-hidden />
                  </RoundButton>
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
              className="bg-card min-h-11 cursor-pointer rounded-xl border-2 px-2.5 py-1 text-left text-sm font-semibold disabled:cursor-default disabled:opacity-40"
            >
              Exhaustion +1{exhaustion ? ` (now ${exhaustion})` : ''}
            </button>
          </div>
        </Inline>
      ) : null}
    </SheetSection>
  )
}
