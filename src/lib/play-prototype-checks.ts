import type { PlayEffect } from './play-prototype'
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

/** The skills a DM asks for most, in that order: these lead the "What do I add?" list. */
export const COMMON_CHECKS: readonly Skill[] = [
  'perception',
  'athletics',
  'stealth',
  'insight',
  'investigation',
  'persuasion',
]

/** The passive scores a DM uses without asking for a roll. */
export const PASSIVE_CHECKS: readonly Skill[] = ['perception', 'insight', 'investigation']

/**
 * The most-rolled skills first, then the rest by name; or, with something typed, the skills whose
 * name or ability starts a word with it ("wis" finds every Wisdom skill).
 */
export function searchChecks(checks: readonly SheetCheck[], query: string): SheetCheck[] {
  const byName = checks.toSorted((left, right) => left.name.localeCompare(right.name))
  const typed = query.trim().toLowerCase()
  if (!typed) {
    const common = COMMON_CHECKS.flatMap((key) => checks.find((check) => check.key === key) ?? [])
    return [...common, ...byName.filter((check) => !COMMON_CHECKS.includes(check.key))]
  }
  const matches = (text: string) =>
    text
      .toLowerCase()
      .split(/\s+/)
      .some((word) => word.startsWith(typed))
  const named = byName.filter((check) => matches(check.name))
  const sameAbility = byName.filter((check) => !named.includes(check) && matches(check.abilityName))
  return [...named, ...sameAbility]
}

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

/** What something on you does to a skill check. */
export type CheckNote = {
  /** The effect's name, as it shows under "On you right now". */
  from: string
  /** "Disadvantage", "−2", "Fails if it needs sight". */
  short: string
  /** The whole sentence, in the player's voice. */
  why: string
  disadvantage?: true
  /** A number taken off the roll. */
  penalty?: number
}

const EXHAUSTION = /^exhaustion(?: (\d))?$/i

const conditionOf = (effect: PlayEffect) =>
  effect.about?.kind === 'condition' ? effect.about.key : undefined

/**
 * What the effects on you change about one skill check: Poisoned and Frightened give
 * disadvantage, Exhaustion takes 2 off per level, and a sense you lost fails Perception that
 * needs it. Other conditions leave ability checks alone.
 */
export function checkNotes(effects: readonly PlayEffect[], check: SheetCheck): CheckNote[] {
  return effects.flatMap((effect): CheckNote[] => {
    const condition = conditionOf(effect)
    const from = effect.name
    if (condition === 'poisoned')
      return [
        {
          from,
          short: 'Disadvantage',
          why: 'You’re Poisoned: roll two d20s and use the lower one.',
          disadvantage: true,
        },
      ]
    if (condition === 'frightened')
      return [
        {
          from,
          short: 'Disadvantage while you see it',
          why: 'You’re Frightened: while you can see what frightens you, roll two d20s and use the lower one.',
        },
      ]
    if (condition === 'blinded' && check.key === 'perception')
      return [
        {
          from,
          short: 'Fails if it needs sight',
          why: 'You’re Blinded: a check that needs sight fails.',
        },
      ]
    if (condition === 'deafened' && check.key === 'perception')
      return [
        {
          from,
          short: 'Fails if it needs hearing',
          why: 'You’re Deafened: a check that needs hearing fails.',
        },
      ]
    const exhaustion = EXHAUSTION.exec(effect.name)
    if (exhaustion) {
      const penalty = 2 * Number(exhaustion[1] ?? 1)
      return [
        {
          from,
          short: `−${penalty}`,
          why: `${effect.name}: take ${penalty} off every d20 roll. It’s already in the number shown.`,
          penalty,
        },
      ]
    }
    return []
  })
}

/** What you add right now: the skill's bonus with what the effects on you take off. */
export function checkBonus(check: SheetCheck, notes: readonly CheckNote[]) {
  return check.bonus - notes.reduce((sum, note) => sum + (note.penalty ?? 0), 0)
}

/** A passive score is 10 plus what you add; disadvantage makes it 5 lower. */
export function passiveScore(check: SheetCheck, notes: readonly CheckNote[]) {
  return 10 + checkBonus(check, notes) - (notes.some((note) => note.disadvantage) ? 5 : 0)
}
