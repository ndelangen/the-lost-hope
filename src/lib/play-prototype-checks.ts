import { bonusNow, rollNotes, type OnYou, type RollNote } from './play-prototype-rolls'
import { rules, SKILL_KEYS, skillAbility, type AbilityId, type Skill } from './rules'
import type { DerivedStats } from './stat-block'

/**
 * Skill checks on the player sheet prototype: what you add to the d20 for every skill, and what
 * the conditions on you do to that roll. The d20 itself is rolled at the table.
 */

export type SheetCheck = {
  key: Skill
  name: string
  ability: AbilityId
  /** "Wisdom". */
  abilityName: string
  bonus: number
  training: 'none' | 'proficient' | 'expert'
}

/** Every skill, trained or not: an untrained skill adds the bare ability modifier. */
export function sheetChecks(
  training: Partial<Record<Skill, 'proficient' | 'expert'>> | undefined,
  block: Pick<DerivedStats, 'skills' | 'modifier'>,
): SheetCheck[] {
  return SKILL_KEYS.map((key) => {
    const ability = skillAbility(key)
    return {
      key,
      name: rules[key].name,
      ability,
      abilityName: rules[ability].name,
      bonus: block.skills.find((skill) => skill.skill === key)?.bonus ?? block.modifier[ability],
      training: training?.[key] ?? 'none',
    }
  })
}

/** The passive scores a DM uses without asking for a roll. */
export const PASSIVE_CHECKS: readonly Skill[] = ['perception', 'insight', 'investigation']

/** Skills under their ability, in stat-block order. An ability without skills keeps its place. */
export function checksByAbility(
  checks: readonly SheetCheck[],
  abilities: readonly { id: AbilityId; modifier: number }[],
) {
  return abilities.map(({ id, modifier }) => ({
    ability: id,
    name: rules[id].name,
    modifier,
    checks: checks.filter((check) => check.ability === id),
  }))
}

/** What everything on you does to one skill check. */
export const checkNotes = (on: Pick<OnYou, 'effects' | 'exhaustion'>, check: SheetCheck) =>
  rollNotes(on, { kind: 'check', skill: check.key, ability: check.ability })

/** What you add right now: the skill's bonus with what is on you taken off. */
export const checkBonus = (check: SheetCheck, notes: readonly RollNote[]) =>
  bonusNow(check.bonus, notes)

/** A passive score is 10 plus what you add; disadvantage makes it 5 lower. */
export function passiveScore(check: SheetCheck, notes: readonly RollNote[]) {
  return 10 + checkBonus(check, notes) - (notes.some((note) => note.disadvantage) ? 5 : 0)
}
