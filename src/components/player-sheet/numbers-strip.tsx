import { Star } from 'lucide-react'
import type { ReactNode } from 'react'

import { toggleInspiration } from '#/lib/player-sheet'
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
 * with what is on you worked in, and Heroic Inspiration as a switch.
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
          aria-pressed={state.inspiration}
          onClick={() => act(toggleInspiration)}
          className={cn(
            'bg-card col-span-2 flex min-h-11 min-w-0 cursor-pointer items-center justify-center gap-1.5 rounded-xl border px-1.5 text-[13px] leading-tight font-bold md:col-span-1',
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
      {speed.notes.map((note) => (
        <p key={note} className={cn('text-[13px] font-semibold', TONE_TEXT.cond)}>
          {note}
        </p>
      ))}
    </section>
  )
}
