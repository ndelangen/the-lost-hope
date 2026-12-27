import type { Content } from '#/definitions/content'
import type { Ability } from '#/definitions/stat-block'

import { contentToText } from './campaign'

/** What a spell needs to say what a bigger slot does with it. */
export type LeveledSpell = { level: number; text: Content }

const HIGHER_LEVELS = /^(?:Using a Higher-Level Spell Slot|At Higher Levels)\.\s*/
/** The dice in a line of rules text: "2d8". */
const DICE = /\b(\d+)d(\d+)\b/g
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

/** What each slot level above the spell's own adds to it, as its own text says. */
type Growth =
  | { kind: 'dice'; count: number; die: string; more: number; healing: boolean }
  | { kind: 'either'; more: number; die: string; of: string }
  | { kind: 'flat'; amount: number; more: number }
  | { kind: 'darts'; count: number; each: string }
  | { kind: 'targets'; count: number; noun: string }
  | { kind: 'ends' }
  | { kind: 'summons'; ac: [number, number]; hp: [number, number] }

const leadOf = (spell: LeveledSpell) => contentToText(spell.text[0]).replace(/\s+/g, ' ')

/** What a spell gains from a bigger slot, read from its own sentence about them. */
export function slotGrowth(spell: LeveledSpell): Growth | undefined {
  const higher = higherLevelsOf(spell.text)
  if (!higher) return undefined
  const lead = leadOf(spell)

  // "The cold or the acid damage, your choice": no single roll says it.
  const either =
    /^The (\w+) or the (\w+) damage, your choice, increases by (\d+)d(\d+) for each/i.exec(higher)
  if (either)
    return {
      kind: 'either',
      more: Number(either[3]),
      die: either[4]!,
      of: `${either[1]} or ${either[2]} damage, your choice`,
    }

  const dice = /(damage|healing) increases by (\d+)d(\d+) for e(?:ach|very)/i.exec(higher)
  const base = dice && [...lead.matchAll(DICE)].find(([, , die]) => die === dice[3])
  if (dice && base)
    return {
      kind: 'dice',
      count: Number(base[1]),
      die: dice[3]!,
      more: Number(dice[2]),
      healing: dice[1]!.toLowerCase() === 'healing',
    }

  const flat = /temporary hit points and the damage each increase by (\d+) for each/i.exec(higher)
  const temporary = /(\d+) temporary/i.exec(lead)
  if (flat && temporary)
    return { kind: 'flat', amount: Number(temporary[1]), more: Number(flat[1]) }

  const darts = /\b(\w+) glowing darts/i.exec(lead)
  const each = /(\d+d\d+(?: \+ \d+)?) (\w+) damage/i.exec(lead)
  if (/one more dart for each/i.test(higher) && darts && each)
    return {
      kind: 'darts',
      count: countOf(darts[1]!),
      each: `${each[1]} ${each[2]!.toLowerCase()} damage each`,
    }

  const targets = /(?:target|affect) one additional (\w+) for each/i.exec(higher)
  if (targets) {
    // Bless and Bane start with "up to three creatures"; the others with one.
    const several = /\bup to (\w+) (?:creature|humanoid)s\b/i.exec(lead)
    return {
      kind: 'targets',
      count: several ? countOf(several[1]!) : 1,
      noun: targets[1]!.toLowerCase(),
    }
  }

  // Dispel Magic: "if the spell’s level is equal to or less than the level of the spell slot you use".
  if (/equal to or less than the level of the spell slot/i.test(higher)) return { kind: 'ends' }

  // Find Steed: "Use the spell slot’s level for the spell’s level in the stat block."
  if (/spell.s level in the stat block/i.test(higher)) {
    const block = spell.text.map(contentToText).join('\n')
    const ac = /^AC (\d+) \+ (\d+) per spell level/m.exec(block)
    const hp = /^HP (\d+) \+ (\d+) per spell level/m.exec(block)
    if (ac && hp)
      return {
        kind: 'summons',
        ac: [Number(ac[1]), Number(ac[2])],
        hp: [Number(hp[1]), Number(hp[2])],
      }
  }
  return undefined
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
  const growth = slotGrowth(spell)
  switch (growth?.kind) {
    case 'dice': {
      const lead = leadOf(spell)
      const roll = `${growth.count + above * growth.more}d${growth.die}`
      const adds = /plus your spellcasting ability modifier/i.test(lead) && modifier !== undefined
      const total =
        adds && modifier !== 0 ? `${roll} ${modifier < 0 ? '−' : '+'} ${Math.abs(modifier)}` : roll
      if (growth.healing) return `${total} hit points back`
      const type = new RegExp(`${growth.count}d${growth.die} (\\w+) damage`, 'i').exec(lead)?.[1]
      return [total, type?.toLowerCase(), 'damage'].filter(Boolean).join(' ')
    }
    case 'either':
      return above === 0 ? undefined : `${above * growth.more}d${growth.die} more ${growth.of}`
    case 'flat': {
      const amount = growth.amount + above * growth.more
      return `${amount} temporary hit points, ${amount} damage back`
    }
    case 'darts':
      return `${growth.count + above} darts, ${growth.each}`
    case 'targets': {
      const count = growth.count + above
      return `${count} ${growth.noun}${count === 1 ? '' : 's'}`
    }
    case 'ends':
      return `Ends spells up to level ${level}`
    case 'summons':
      return `AC ${growth.ac[0] + level * growth.ac[1]}, ${growth.hp[0] + level * growth.hp[1]} hit points`
    case undefined:
  }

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

/** Rewrites the numbers in a line of a spell's rules text to those of a slot level. */
function rewriterFor(spell: LeveledSpell, level: number): ((line: string) => string) | undefined {
  const above = level - spell.level
  const growth = above > 0 ? slotGrowth(spell) : undefined
  switch (growth?.kind) {
    case 'dice':
      return (line) =>
        line.replace(DICE, (dice, count, die) =>
          Number(count) === growth.count && die === growth.die
            ? `${growth.count + above * growth.more}d${die}`
            : dice,
        )
    case 'flat': {
      const amounts = new RegExp(
        `\\b${growth.amount}(?= temporary\\b)|(?<=\\btakes )${growth.amount}\\b`,
        'g',
      )
      return (line) => line.replace(amounts, String(growth.amount + above * growth.more))
    }
    case 'darts':
      return (line) =>
        line.replace(
          /\b\w+(?= glowing darts)/,
          COUNTS[growth.count + above] ?? String(growth.count + above),
        )
    case 'ends':
      return (line) =>
        line
          .replace(`level ${spell.level} or lower`, `level ${level} or lower`)
          .replace(`level ${spell.level + 1} or higher`, `level ${level + 1} or higher`)
    default:
      return undefined
  }
}

/** A line about a spell, such as what it leaves on a target, with the numbers of a slot level. */
export const spellLineAt = (spell: LeveledSpell, level: number, line: string): string =>
  rewriterFor(spell, level)?.(line) ?? line

/**
 * A spell's text with the numbers of a slot level in it, or undefined when they are the printed
 * ones. Its sentence about bigger slots stays as printed.
 */
export function spellTextAt(spell: LeveledSpell, level: number): Content | undefined {
  const rewrite = rewriterFor(spell, level)
  if (!rewrite) return undefined
  return spell.text.map((paragraph) =>
    HIGHER_LEVELS.test(contentToText(paragraph))
      ? paragraph
      : paragraph.map((part) => (typeof part === 'string' ? rewrite(part) : part)),
  )
}

/**
 * An ability that writes a spell out, as it is when cast with a slot of this level: its dice, how
 * many creatures it picks, and the numbers in its text.
 */
export function abilityAtSlotLevel<Written extends Ability>(
  ability: Written,
  spell: LeveledSpell,
  level: number,
): Written {
  const above = level - spell.level
  if (above <= 0) return ability
  const rewrite = rewriterFor(spell, level) ?? ((line: string) => line)
  const tokens = (text: Ability['text']) =>
    text.map((token) => (typeof token === 'string' ? rewrite(token) : token))
  const rolled = <Roll extends { dice: string }>(damage: Roll[]) =>
    damage.map((roll) => ({ ...roll, dice: rewrite(roll.dice) }))
  const { attack, save } = ability
  const more = slotGrowth(spell)?.kind === 'targets' ? above : 0
  return {
    ...ability,
    text: tokens(ability.text),
    ...(attack ? { attack: { ...attack, damage: rolled(attack.damage) } } : {}),
    ...(save
      ? {
          save: {
            ...save,
            target:
              'creatures' in save.target
                ? { ...save.target, creatures: save.target.creatures + more }
                : save.target,
            onFail: {
              ...save.onFail,
              ...(save.onFail.damage ? { damage: rolled(save.onFail.damage) } : {}),
              ...(save.onFail.also ? { also: tokens(save.onFail.also) } : {}),
            },
          },
        }
      : {}),
  }
}
