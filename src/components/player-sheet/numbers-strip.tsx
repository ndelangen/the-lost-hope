import { Minus, Plus, Star } from 'lucide-react'
import { memo, useRef, type ComponentPropsWithoutRef, type ReactNode } from 'react'
import { GiCursedStar, GiToken } from 'react-icons/gi'

import {
  adjustTokens,
  gainInspiration,
  spendDmToken,
  spendInspiration,
  type PlayState,
} from '#/lib/player-sheet'
import { bonusNow, rollNotes, speedNow } from '#/lib/player-sheet-rolls'
import type { RuleKey } from '#/lib/rules'
import { signed } from '#/lib/stat-block'
import { cn } from '#/lib/utils'

import { Count } from './controls'
import { Rule } from './help'
import { PANEL_PART } from './layout'
import { flip, inspire } from './moments'
import { pop, tick, useChange, useTurnedOn } from './motion'
import type { TabProps } from './tab-props'
import { TONE_TEXT } from './tones'

/**
 * The numbers that are always on, at the top of the Combat and RolePlay panels: initiative,
 * speed, proficiency bonus, passive Perception and your spell numbers, each as it is right now
 * with what is on you worked in, Heroic Inspiration as a switch, and your DM and curse tokens,
 * which you count yourself.
 *
 * The numbers something on you starts to change turn amber together and tick; the star throws its
 * rays when you are inspired, and a token you are given flips onto the sheet.
 */
export const NumbersStrip = memo(function NumbersStrip({
  sheet,
  state,
  act,
}: Pick<TabProps, 'sheet' | 'state' | 'act'>) {
  const initiativeNotes = rollNotes(state, { kind: 'initiative' })
  const initiative = bonusNow(sheet.block.initiative, initiativeNotes)
  const speed = speedNow(sheet.speed, state)
  const attackNotes = rollNotes(state, { kind: 'attack' })
  const perception = sheet.checks.find((check) => check.key === 'perception')
  const perceptionNotes = rollNotes(state, { kind: 'check', skill: 'perception', ability: 'wis' })
  const passive =
    10 +
    bonusNow(perception?.bonus ?? 0, perceptionNotes) -
    (perceptionNotes.some((note) => note.disadvantage) ? 5 : 0)
  const numbers: { rule: RuleKey; label: string; value: ReactNode; changed?: boolean }[] = [
    {
      rule: 'initiative',
      label: 'Initiative',
      value: signed(initiative),
      changed: initiativeNotes.length > 0,
    },
    {
      rule: 'speed',
      label: 'Speed',
      value: `${speed.feet} ft.`,
      changed: speed.feet !== sheet.speed,
    },
    {
      rule: 'proficiency_bonus',
      label: 'Proficiency',
      value: signed(sheet.block.proficiencyBonus),
    },
    {
      rule: 'passive_perception',
      label: 'Passive Perc.',
      value: passive,
      changed: passive !== sheet.block.passivePerception,
    },
    ...sheet.casters.flatMap((caster) => {
      // Classes that cast with different abilities have numbers of their own.
      const whose = sheet.casters.length > 1 ? caster.name : 'Spell'
      return [
        { rule: 'difficulty_class' as const, label: `${whose} DC`, value: caster.saveDc },
        {
          rule: 'attack_roll' as const,
          label: `${whose} attack`,
          value: signed(bonusNow(caster.attack, attackNotes)),
          changed: attackNotes.length > 0,
        },
      ]
    }),
  ]
  const cells = useRef<HTMLDivElement>(null)
  const star = useRef<SVGSVGElement>(null)
  const dmToken = useRef<HTMLSpanElement>(null)
  const curseToken = useRef<HTMLSpanElement>(null)
  useTurnedOn(
    numbers.map((number) => Boolean(number.changed)),
    (index) => tick(cells.current?.children[index]?.querySelector('b')),
  )
  useChange(state.inspiration, (_, inspired) => {
    if (inspired) inspire(star.current)
    else pop(star.current, 0.7)
  })
  useChange(state.dmTokens, (before, now) => {
    if (now > before) flip(dmToken.current)
  })
  useChange(state.curseTokens, (before, now) => {
    if (now > before) flip(curseToken.current)
  })
  return (
    <section aria-label="Your numbers" className={cn('grid gap-1.5 md:col-span-2', PANEL_PART)}>
      <div ref={cells} className="grid grid-cols-4 gap-[5px] md:grid-cols-7">
        {numbers.map((number) => (
          <div
            key={number.label}
            className={cn(
              'bg-card grid min-w-0 place-items-center rounded-xl border px-0.5 py-1 text-center',
              number.changed && 'border-amber-400/55',
            )}
          >
            <span className="text-muted-foreground max-w-full truncate text-[10px] leading-tight font-bold uppercase [&_button]:[text-transform:inherit]">
              <Rule rule={number.rule}>{number.label}</Rule>
            </span>
            <b className={cn('text-[17px] tabular-nums', number.changed && TONE_TEXT.cond)}>
              {number.value}
            </b>
          </div>
        ))}
        <button
          type="button"
          aria-pressed={state.inspiration}
          onClick={() => act(state.inspiration ? spendInspiration : gainInspiration)}
          className={cn(
            'bg-card col-span-2 flex min-h-11 min-w-0 cursor-pointer items-center justify-center gap-1.5 rounded-xl border px-1.5 text-[13px] leading-tight font-bold md:col-span-1',
            state.inspiration
              ? 'border-yellow-400 bg-yellow-400/20'
              : 'text-muted-foreground border-dashed',
          )}
        >
          <Star
            ref={star}
            aria-hidden
            className={cn(
              'size-5 shrink-0',
              state.inspiration && 'fill-yellow-400 text-yellow-500',
            )}
          />
          {state.inspiration ? 'Inspired: tap to use' : 'Tap when inspired'}
        </button>
      </div>
      <div className="grid grid-cols-2 gap-[5px]">
        <div
          className={cn(
            'bg-card flex min-h-11 min-w-0 items-stretch overflow-hidden rounded-xl border',
            state.dmTokens ? 'border-amber-400 bg-amber-400/15' : 'text-muted-foreground',
          )}
        >
          <button
            type="button"
            disabled={state.dmTokens === 0}
            onClick={() => act(spendDmToken)}
            className="flex min-w-0 flex-1 cursor-pointer items-center gap-1.5 py-1 pl-2 text-left text-[13px] leading-tight font-bold disabled:cursor-default"
          >
            <span ref={dmToken} className="shrink-0">
              <GiToken
                aria-hidden
                className={cn('size-5', state.dmTokens > 0 && 'text-amber-600 dark:text-amber-300')}
              />
            </span>
            <span className="min-w-0">
              <Count value={state.dmTokens} /> DM {state.dmTokens === 1 ? 'token' : 'tokens'}
              {state.dmTokens ? (
                <span className="block text-[11px] font-semibold whitespace-nowrap">
                  Tap: Advantage
                </span>
              ) : null}
            </span>
          </button>
          <TokenStep label="One DM token more" onClick={() => act(oneMoreDmToken)}>
            <Plus aria-hidden />
          </TokenStep>
        </div>
        <div
          className={cn(
            'bg-card flex min-h-11 min-w-0 items-stretch overflow-hidden rounded-xl border',
            state.curseTokens ? 'border-violet-400/60 bg-violet-400/10' : 'text-muted-foreground',
          )}
        >
          <TokenStep
            label="One curse token less"
            disabled={state.curseTokens === 0}
            onClick={() => act(oneLessCurseToken)}
          >
            <Minus aria-hidden />
          </TokenStep>
          <p className="flex min-w-0 flex-1 items-center justify-center gap-1 text-[13px] leading-tight font-bold">
            <span ref={curseToken} className="shrink-0">
              <GiCursedStar
                aria-hidden
                className={cn(
                  'size-5',
                  state.curseTokens > 0 && 'text-violet-600 dark:text-violet-300',
                )}
              />
            </span>
            <span>
              <Count value={state.curseTokens} /> curse
            </span>
          </p>
          <TokenStep label="One curse token more" onClick={() => act(oneMoreCurseToken)}>
            <Plus aria-hidden />
          </TokenStep>
        </div>
      </div>
      {speed.notes.map((note) => (
        <p key={note} className={cn('text-[13px] font-semibold', TONE_TEXT.cond)}>
          {note}
        </p>
      ))}
    </section>
  )
})

const oneMoreDmToken = (state: PlayState) => adjustTokens(state, 'dmTokens', 1)
const oneMoreCurseToken = (state: PlayState) => adjustTokens(state, 'curseTokens', 1)
const oneLessCurseToken = (state: PlayState) => adjustTokens(state, 'curseTokens', -1)

/** One token more or less, at the edge of its count. */
function TokenStep({
  label,
  ...props
}: { label: string } & Pick<
  ComponentPropsWithoutRef<'button'>,
  'disabled' | 'onClick' | 'children'
>) {
  return (
    <button
      type="button"
      aria-label={label}
      className="text-foreground active:bg-muted grid w-11 shrink-0 cursor-pointer place-items-center disabled:cursor-default disabled:opacity-30 [&_svg]:size-5"
      {...props}
    />
  )
}
