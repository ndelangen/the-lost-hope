import { conditionsOf, type PlayEffect } from './play-prototype'
import { rules, type AbilityId, type Skill } from './rules'

/**
 * What is on you does to what you roll and to what you can do, on the player sheet prototype:
 * conditions, exhaustion and blessings read into notes the sheet shows right on the number.
 */

/** Everything on a character that changes a roll. */
export type OnYou = { effects: readonly PlayEffect[]; exhaustion: number; hp: number }

export type Roll =
  | { kind: 'check'; skill?: Skill; ability: AbilityId }
  | { kind: 'attack' }
  | { kind: 'save'; ability: AbilityId }
  | { kind: 'initiative' }

/** What something on you does to a d20 roll. */
export type RollNote = {
  /** The effect's name, as it shows under "On you right now". */
  from: string
  /** "Disadvantage", "−2", "Fails if it needs sight". */
  short: string
  /** The whole sentence, in the player's voice. */
  why: string
  disadvantage?: true
  advantage?: true
  /** The roll fails without rolling. */
  fails?: true
  /** A number taken off the roll. */
  penalty?: number
}

const TWO_DICE_LOW = 'roll two d20s and use the lower one'

type Rule = (roll: Roll) => Omit<RollNote, 'from'> | undefined

const disadvantage = (why: string): Omit<RollNote, 'from'> => ({
  short: 'Disadvantage',
  why,
  disadvantage: true,
})

const failsStrDex: Rule = (roll) =>
  roll.kind === 'save' && (roll.ability === 'str' || roll.ability === 'dex')
    ? { short: 'Fails', why: 'Strength and Dexterity saves fail by themselves', fails: true }
    : undefined

/** What each condition does to a roll, from the 2024 rules glossary. */
const CONDITION_RULES: Readonly<Record<string, Rule>> = {
  poisoned: (roll) =>
    roll.kind === 'attack' || roll.kind === 'check' ? disadvantage(TWO_DICE_LOW) : undefined,
  frightened: (roll) =>
    roll.kind === 'attack' || roll.kind === 'check'
      ? {
          short: 'Disadvantage while you see it',
          why: `while you can see what frightens you, ${TWO_DICE_LOW}`,
        }
      : undefined,
  blinded: (roll) =>
    roll.kind === 'attack'
      ? disadvantage(TWO_DICE_LOW)
      : roll.kind === 'check' && roll.skill === 'perception'
        ? { short: 'Fails if it needs sight', why: 'a check that needs sight fails' }
        : undefined,
  deafened: (roll) =>
    roll.kind === 'check' && roll.skill === 'perception'
      ? { short: 'Fails if it needs hearing', why: 'a check that needs hearing fails' }
      : undefined,
  prone: (roll) => (roll.kind === 'attack' ? disadvantage(TWO_DICE_LOW) : undefined),
  restrained: (roll) =>
    roll.kind === 'attack' || (roll.kind === 'save' && roll.ability === 'dex')
      ? disadvantage(TWO_DICE_LOW)
      : undefined,
  grappled: (roll) =>
    roll.kind === 'attack'
      ? {
          short: 'Disadvantage, except against your grappler',
          why: `against anyone but the one holding you, ${TWO_DICE_LOW}`,
        }
      : undefined,
  invisible: (roll) =>
    roll.kind === 'attack' || roll.kind === 'initiative'
      ? { short: 'Advantage', why: 'roll two d20s and use the higher one', advantage: true }
      : undefined,
  incapacitated: (roll) => (roll.kind === 'initiative' ? disadvantage(TWO_DICE_LOW) : undefined),
  paralyzed: failsStrDex,
  petrified: failsStrDex,
  stunned: failsStrDex,
  unconscious: failsStrDex,
}

const conditionName = (key: string) => (key in rules ? rules[key as keyof typeof rules].name : key)

/**
 * What everything on you changes about one d20 roll. Conditions follow the rules glossary, each
 * level of exhaustion takes 2 off every d20 Test, and Bless adds a d4 to attacks and saves.
 */
export function rollNotes(on: Pick<OnYou, 'effects' | 'exhaustion'>, roll: Roll): RollNote[] {
  const fromEffects = on.effects.flatMap((effect): RollNote[] => {
    const fromConditions = conditionsOf(effect).flatMap((key) => {
      const note = CONDITION_RULES[key]?.(roll)
      if (!note) return []
      const why = `You’re ${conditionName(key)}: ${note.why}.`
      return [{ ...note, from: effect.name, why }]
    })
    const blessed =
      effect.about?.kind === 'spell' &&
      effect.about.key === 'bless' &&
      (roll.kind === 'attack' || roll.kind === 'save')
    return blessed
      ? [
          ...fromConditions,
          {
            from: effect.name,
            short: 'Add 1d4',
            why: 'You’re blessed: roll a d4 too and add it.',
          },
        ]
      : fromConditions
  })
  if (on.exhaustion <= 0) return fromEffects
  const penalty = 2 * on.exhaustion
  return [
    ...fromEffects,
    {
      from: `Exhaustion ${on.exhaustion}`,
      short: `−${penalty}`,
      why: `Exhaustion ${on.exhaustion}: take ${penalty} off every d20 roll. It’s already in the number shown.`,
      penalty,
    },
  ]
}

/** What you add right now: a bonus with what is on you taken off. */
export function bonusNow(bonus: number, notes: readonly RollNote[]) {
  return bonus - notes.reduce((sum, note) => sum + (note.penalty ?? 0), 0)
}

/** The conditions under which you can't take actions, bonus actions or reactions. */
const NO_ACTIONS = ['incapacitated', 'paralyzed', 'petrified', 'stunned', 'unconscious']
/** The conditions that leave you with a Speed of 0. */
const NO_SPEED = ['grappled', 'restrained', 'paralyzed', 'petrified', 'stunned', 'unconscious']

/** Why you can't act at all right now, or nothing when you can. */
export function cantAct(on: OnYou): string | undefined {
  if (on.hp <= 0) return 'You’re at 0 HP.'
  for (const effect of on.effects) {
    const key = conditionsOf(effect).find((condition) => NO_ACTIONS.includes(condition))
    if (key)
      return key === 'incapacitated' && effect.name !== conditionName(key)
        ? `${effect.name} leaves you Incapacitated: no actions, bonus actions or reactions.`
        : `You’re ${conditionName(key)}: no actions, bonus actions or reactions.`
  }
  return undefined
}

/** How far you move right now, and what changed it. */
export function speedNow(walk: number, on: Pick<OnYou, 'effects' | 'exhaustion'>) {
  const stopped = on.effects.flatMap((effect) =>
    conditionsOf(effect)
      .filter((key) => NO_SPEED.includes(key))
      .map((key) => `${conditionName(key)}: your Speed is 0.`),
  )
  if (stopped.length) return { feet: 0, notes: stopped }
  const notes = [
    ...(on.exhaustion > 0 ? [`Exhaustion ${on.exhaustion}: ${5 * on.exhaustion} ft. slower.`] : []),
    ...(on.effects.some((effect) => conditionsOf(effect).includes('prone'))
      ? ['Prone: you crawl at half speed, or spend half your Speed to stand up.']
      : []),
  ]
  return { feet: Math.max(0, walk - 5 * on.exhaustion), notes }
}
