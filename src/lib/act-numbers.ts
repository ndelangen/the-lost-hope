import type { Ability } from '#/definitions/stat-block'

import { rules, type RuleRef } from './rules'
import { numberChange } from './spell-rolls'
import type { StatPart } from './stat-block'

/** One number the DM needs for a creature's ability, as the fight screen shows it on top. */
export type ActNumber = {
  /** "28", "d20 +5", "DC 15". */
  value: string
  says: string
  /** Hit points given back, not taken. */
  heals?: true
  /** The dice to roll instead of dealing `value`, the average. */
  roll?: string
  type?: RuleRef
  /** When it counts, or what a save does to it. */
  when?: string
  /** Why the book's number isn't what the formula gives. */
  note?: string
}

/** An ability's numbers on lines of their own: to hit or the save first, then each damage. */
export function actNumbers(
  ability: Ability,
  summary: readonly StatPart[] | undefined = [],
): ActNumber[] {
  // An attack's summary holds its attack numbers: a save it also asks for only decides what else
  // the hit does, which its steps say.
  const save = ability.attack ? undefined : ability.save
  let when = save ? (save.onSuccess === 'half' ? 'Half if they save' : 'If they fail') : 'On a hit'
  return summary.flatMap((part): ActNumber[] => {
    const note = part.kind === 'value' && part.note ? { note: part.note } : {}
    if (part.kind === 'text' && part.text === ', or ') when = 'Or with two hands'
    if (part.kind === 'value')
      return save
        ? [
            {
              value: `DC ${/\d+/.exec(part.text)?.[0]}`,
              says: `They roll a ${rules[save.ability].name} save`,
              ...note,
            },
          ]
        : [{ value: `d20 ${part.text.replace(/^([+−])/, '$1 ')}`, says: 'to hit', ...note }]
    if (part.kind !== 'damage') return []
    return [
      {
        value: String(part.amount),
        says: 'damage',
        when,
        ...(part.roll === String(part.amount) ? {} : { roll: part.roll }),
        ...(part.type ? { type: part.type } : {}),
      },
    ]
  })
}

/** What a healing spell gives back at a level, from its line "2d4 + 4 hit points back". */
export function healingNumbers(line: string | undefined): ActNumber[] {
  const [, roll, count, sides, plus] =
    /^((\d+)d(\d+)(?: \+ (\d+))?) hit points back/.exec(line ?? '') ?? []
  if (!roll) return []
  const average = Math.floor((Number(count) * (Number(sides) + 1)) / 2) + Number(plus ?? 0)
  return [{ value: String(average), says: 'hit points back', heals: true, roll }]
}

/** What differs in each number from the one that stood in its place: "+1d6" in the dice. */
export const actChanges = (
  before: readonly ActNumber[],
  now: readonly ActNumber[],
): (string | undefined)[] =>
  now.map(({ value, roll }, index) => {
    const was = before[index]
    return was && (numberChange(was.roll, roll) || numberChange(was.value, value) || undefined)
  })
