import type { Content } from '#/definitions/content'

import { contentToText } from './campaign'

/** What a spell needs to say what a bigger slot does with it. */
type LeveledSpell = { level: number; text: Content }

const HIGHER_LEVELS = /^(?:Using a Higher-Level Spell Slot|At Higher Levels)\.\s*/
const COUNTS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine']

/** A spell's own sentence about bigger slots, when it gains from one. */
export function higherLevelsOf(text: Content): string | undefined {
  const paragraph = text.map(contentToText).find((candidate) => HIGHER_LEVELS.test(candidate))
  return paragraph?.replace(HIGHER_LEVELS, '')
}

/** A count written as a word or a number: "three", "3". */
const countOf = (word: string) => {
  const spelled = COUNTS.indexOf(word.toLowerCase())
  return spelled === -1 ? Number(word) : spelled
}

/**
 * What a spell does when cast with a slot of this level, worked out from its own text: "4d8
 * thunder", "5 darts", "3 creatures". The spell's sentence about bigger slots stands in where its
 * wording is not one of the usual ones. Undefined when a bigger slot adds nothing.
 *
 * `modifier` is the caster's spellcasting modifier, for a spell that adds it.
 */
export function atSlotLevel(
  spell: LeveledSpell,
  level: number,
  modifier?: number,
): string | undefined {
  const higher = higherLevelsOf(spell.text)
  if (!higher) return undefined
  const above = level - spell.level
  const lead = contentToText(spell.text[0]).replace(/\s+/g, ' ')

  const dice = /(damage|healing) increases by (\d+)d(\d+) for e(?:ach|very)/i.exec(higher)
  // "The cold or the acid damage, your choice": no single roll says it.
  if (dice && !/^The \w+ or /i.test(higher)) {
    const base = new RegExp(`(\\d+)d${dice[3]}(?: (\\w+) damage)?`, 'i').exec(lead)
    if (base) {
      const roll = `${Number(base[1]) + above * Number(dice[2])}d${dice[3]}`
      const adds = /plus your spellcasting ability modifier/i.test(lead) && modifier !== undefined
      const total =
        adds && modifier !== 0 ? `${roll} ${modifier < 0 ? '−' : '+'} ${Math.abs(modifier)}` : roll
      return dice[1]!.toLowerCase() === 'healing'
        ? `${total} hit points back`
        : [total, base[2]?.toLowerCase(), 'damage'].filter(Boolean).join(' ')
    }
  }

  const flat = /temporary hit points and the damage each increase by (\d+) for each/i.exec(higher)
  if (flat) {
    const base = /(\d+) temporary/i.exec(lead)
    if (base) {
      const amount = Number(base[1]) + above * Number(flat[1])
      return `${amount} temporary hit points, ${amount} damage back`
    }
  }

  if (/one more dart for each/i.test(higher)) {
    const base = /\b(\w+) glowing darts/i.exec(lead)
    const each = /(\d+d\d+(?: \+ \d+)?) (\w+) damage/i.exec(lead)
    if (base && each)
      return `${countOf(base[1]!) + above} darts, ${each[1]} ${each[2]!.toLowerCase()} damage each`
  }

  const targets = /(?:target|affect) one additional (\w+) for each/i.exec(higher)
  if (targets) return `${1 + above} ${targets[1]!.toLowerCase()}${above === 0 ? '' : 's'}`

  // Dispel Magic: "if the spell’s level is equal to or less than the level of the spell slot you use".
  if (/equal to or less than the level of the spell slot/i.test(higher))
    return `Ends spells up to level ${level}`

  // "level 2 (up to 4 hours), 3–4 (up to 8 hours), or 5+ (24 hours)"
  const steps = [...higher.matchAll(/(\d)(?:[–-](\d)|(\+))? \(([^)]+)\)/g)]
  if (steps.length > 1) {
    const step = steps.find(
      ([, from, to, open]) =>
        level >= Number(from) && (Boolean(open) || level <= Number(to ?? from)),
    )
    return step ? `Lasts ${step[4]}` : undefined
  }

  return above === 0 ? undefined : higher
}
