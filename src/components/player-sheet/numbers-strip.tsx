import { Star } from 'lucide-react'
import type { ReactNode } from 'react'
import { GiCursedStar, GiToken } from 'react-icons/gi'

import { spendDmToken, spendInspiration } from '#/lib/player-sheet'
import { bonusNow, rollNotes, speedNow } from '#/lib/player-sheet-rolls'
import type { RuleKey } from '#/lib/rules'
import { signed } from '#/lib/stat-block'
import { cn } from '#/lib/utils'

import { Rule } from './help'
import type { TabProps } from './tab-props'
import { TONE_TEXT } from './tones'

/**
 * The numbers that are always on, at the top of the Combat and RolePlay panels: initiative,
 * speed, proficiency bonus, passive Perception and your spell numbers, each as it is right now
 * with what is on you worked in, Heroic Inspiration as a switch, and your DM and curse tokens.
 */
export function NumbersStrip({ sheet, state, act }: Pick<TabProps, 'sheet' | 'state' | 'act'>) {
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
    ...(sheet.spellSaveDc !== undefined && sheet.spellAttack !== undefined
      ? [
          { rule: 'difficulty_class' as const, label: 'Spell DC', value: sheet.spellSaveDc },
          {
            rule: 'attack_roll' as const,
            label: 'Spell attack',
            value: signed(bonusNow(sheet.spellAttack, attackNotes)),
            changed: attackNotes.length > 0,
          },
        ]
      : []),
  ]
  return (
    <section aria-label="Your numbers" className="grid gap-1.5 md:col-span-2">
      <div className="grid grid-cols-4 gap-[5px] md:grid-cols-7">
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
          disabled={!state.inspiration}
          onClick={() => act(spendInspiration)}
          className={cn(
            'bg-card col-span-2 flex min-h-11 min-w-0 cursor-pointer items-center disabled:cursor-default justify-center gap-1.5 rounded-xl border px-1.5 text-[13px] leading-tight font-bold md:col-span-1',
            state.inspiration
              ? 'border-yellow-400 bg-yellow-400/20'
              : 'text-muted-foreground border-dashed',
          )}
        >
          <Star
            aria-hidden
            className={cn(
              'size-5 shrink-0',
              state.inspiration && 'fill-yellow-400 text-yellow-500',
            )}
          />
          {state.inspiration ? 'Inspired: tap to use' : 'No Inspiration'}
        </button>
      </div>
      <div className="grid grid-cols-[minmax(0,3fr)_minmax(0,2fr)] gap-[5px] md:grid-cols-2">
        <button
          type="button"
          disabled={state.dmTokens === 0}
          onClick={() => act(spendDmToken)}
          className={cn(
            'bg-card flex min-h-11 min-w-0 items-center justify-center gap-1.5 rounded-xl border px-1.5 text-[13px] leading-tight font-bold',
            state.dmTokens
              ? 'cursor-pointer border-amber-400 bg-amber-400/15'
              : 'text-muted-foreground border-dashed',
          )}
        >
          <GiToken
            aria-hidden
            className={cn(
              'size-5 shrink-0',
              state.dmTokens > 0 && 'text-amber-600 dark:text-amber-300',
            )}
          />
          {state.dmTokens ? (
            <span>
              <span className="tabular-nums">{state.dmTokens}</span> DM{' '}
              {state.dmTokens === 1 ? 'token' : 'tokens'}: spend for Advantage
            </span>
          ) : (
            'No DM tokens'
          )}
        </button>
        <p
          className={cn(
            'bg-card flex min-h-11 min-w-0 items-center justify-center gap-1.5 rounded-xl border px-1.5 text-[13px] leading-tight font-bold',
            state.curseTokens ? 'border-violet-400/60 bg-violet-400/10' : 'text-muted-foreground',
          )}
        >
          <GiCursedStar
            aria-hidden
            className={cn(
              'size-5 shrink-0',
              state.curseTokens > 0 && 'text-violet-600 dark:text-violet-300',
            )}
          />
          {state.curseTokens ? (
            <span>
              <span className="tabular-nums">{state.curseTokens}</span> curse{' '}
              {state.curseTokens === 1 ? 'token' : 'tokens'}
            </span>
          ) : (
            'No curse tokens'
          )}
        </p>
      </div>
      {speed.notes.map((note) => (
        <p key={note} className={cn('text-[13px] font-semibold', TONE_TEXT.cond)}>
          {note}
        </p>
      ))}
    </section>
  )
}
