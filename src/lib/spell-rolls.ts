import type { Content } from '#/definitions/content'

import { atSlotLevel, slotGrowth, type LeveledSpell } from './spell-levels'

/**
 * One number of a spell a player looks for: what they roll ("3d8", thunder damage), or what else a
 * bigger slot changes ("2", creatures).
 */
export type SpellNumber = {
  /** "3d8", "2d8 + 4", "2"; left out where only words say it. */
  value?: string
  /** What the number is: "thunder damage". */
  says: string
  /** When it counts, or what a save does to it. */
  when?: string
  /** Dice the player picks up. */
  roll?: true
}

/** Dice a spell has its caster (or whoever it is on) roll, at the spell's own level. */
type RollRule = {
  count: number
  die: number
  plus?: number | 'casting'
  /** Dice each slot level above the spell's own adds. */
  more?: number
  /** What each slot level above the spell's own adds to `plus`. */
  morePlus?: number
  says: string
  when?: string
  /** A cantrip's die that stays the same at every character level. */
  fixed?: true
}

const HALF = 'Half if they save'
const HIT = 'On a hit'

/**
 * The dice of every spell the party can use, by library key, checked against the library's text by
 * a test. A spell that isn't here still shows the dice a bigger slot raises.
 */
export const SPELL_ROLLS: Readonly<Record<string, readonly RollRule[]>> = {
  arms_of_hadar: [{ count: 2, die: 6, more: 1, says: 'necrotic damage', when: HALF }],
  bane: [{ count: 1, die: 4, says: 'off attack rolls and saves', when: 'They roll it, each time' }],
  bless: [{ count: 1, die: 4, says: 'on attack rolls and saves', when: 'They add it, each time' }],
  burning_hands: [{ count: 3, die: 6, more: 1, says: 'fire damage', when: HALF }],
  catapult_xanathar: [
    { count: 3, die: 8, more: 1, says: 'bludgeoning damage', when: 'If it fails the save' },
  ],
  chromatic_orb: [
    {
      count: 3,
      die: 8,
      more: 1,
      says: 'damage of the type you pick',
      when: `${HIT}. Two the same: it can leap`,
    },
  ],
  cloud_of_daggers: [{ count: 4, die: 4, more: 2, says: 'slashing damage', when: 'No save' }],
  cure_wounds: [{ count: 2, die: 8, plus: 'casting', more: 2, says: 'hit points back' }],
  dissonant_whispers: [{ count: 3, die: 6, more: 1, says: 'psychic damage', when: HALF }],
  divine_favor: [
    { count: 1, die: 4, says: 'extra radiant damage', when: 'Each time your weapon hits' },
  ],
  divine_smite: [
    {
      count: 2,
      die: 8,
      more: 1,
      says: 'extra radiant damage',
      when: 'A Fiend or an Undead takes 1d8 more',
    },
  ],
  eldritch_blast: [{ count: 1, die: 10, says: 'force damage', when: 'Each beam that hits' }],
  false_life: [{ count: 2, die: 4, plus: 4, morePlus: 5, says: 'temporary hit points' }],
  find_steed: [
    { count: 1, die: 8, plus: 2, morePlus: 1, says: 'damage', when: 'When your steed hits' },
  ],
  fire_bolt: [{ count: 1, die: 10, says: 'fire damage', when: HIT }],
  guidance: [
    {
      count: 1,
      die: 4,
      fixed: true,
      says: 'on a check with the skill you pick',
      when: 'They add it',
    },
  ],
  guiding_bolt: [{ count: 4, die: 6, more: 1, says: 'radiant damage', when: HIT }],
  hellish_rebuke: [{ count: 2, die: 10, more: 1, says: 'fire damage', when: HALF }],
  hex: [{ count: 1, die: 6, says: 'extra necrotic damage', when: 'Each time you hit the target' }],
  hunger_of_hadar: [
    { count: 2, die: 6, says: 'cold damage', when: 'When it starts its turn there' },
    {
      count: 2,
      die: 6,
      says: 'acid damage',
      when: 'When it ends its turn there and fails the save',
    },
  ],
  ice_knife: [
    { count: 1, die: 10, says: 'piercing damage', when: HIT },
    {
      count: 2,
      die: 6,
      more: 1,
      says: 'cold damage',
      when: 'Hit or miss: everyone close who fails the save',
    },
  ],
  magic_missile: [
    { count: 1, die: 4, plus: 1, says: 'force damage', when: 'Each dart, and it always hits' },
  ],
  mind_spike: [{ count: 3, die: 8, more: 1, says: 'psychic damage', when: HALF }],
  phantasmal_force: [
    {
      count: 2,
      die: 8,
      says: 'psychic damage',
      when: 'Each of your turns, if the illusion can hurt it',
    },
  ],
  prayer_of_healing: [
    { count: 2, die: 8, more: 1, says: 'hit points back', when: 'For each of them' },
  ],
  ray_of_enfeeblement: [
    { count: 1, die: 8, says: 'off its damage rolls', when: 'If it fails the save' },
  ],
  ray_of_sickness: [{ count: 2, die: 8, more: 1, says: 'poison damage', when: HIT }],
  searing_smite: [
    {
      count: 1,
      die: 6,
      more: 1,
      says: 'extra fire damage',
      when: 'Now, and at the start of each of its turns',
    },
  ],
  shining_smite: [{ count: 2, die: 6, more: 1, says: 'extra radiant damage' }],
  shocking_grasp: [{ count: 1, die: 8, says: 'lightning damage', when: HIT }],
  summon_fey: [
    { count: 2, die: 6, plus: 6, morePlus: 1, says: 'force damage', when: 'When the spirit hits' },
  ],
  summon_undead: [
    {
      count: 1,
      die: 8,
      plus: 6,
      morePlus: 1,
      says: 'necrotic damage',
      when: 'When a Ghostly spirit hits',
    },
    {
      count: 1,
      die: 6,
      plus: 6,
      morePlus: 1,
      says: 'slashing damage',
      when: 'When a Putrid spirit hits',
    },
    {
      count: 2,
      die: 4,
      plus: 6,
      morePlus: 1,
      says: 'necrotic damage',
      when: 'When a Skeletal spirit hits',
    },
  ],
  thunderous_smite: [{ count: 2, die: 6, more: 1, says: 'extra thunder damage' }],
  thunderwave: [{ count: 2, die: 8, more: 1, says: 'thunder damage', when: HALF }],
  vampiric_touch: [
    { count: 3, die: 6, more: 1, says: 'necrotic damage', when: `${HIT}. You heal half of it` },
  ],
  witch_bolt: [
    { count: 2, die: 12, more: 1, says: 'lightning damage', when: HIT },
    { count: 1, die: 12, says: 'lightning damage', when: 'Each later turn, as a Bonus Action' },
  ],
  wrathful_smite: [{ count: 1, die: 6, more: 1, says: 'extra necrotic damage' }],
}

/** What a spell's length is called among its numbers, where the level decides it. */
export const LONGEST = 'at the longest'

/** Writes dice with what is added to them: "2d8 + 4". */
export const diceText = (count: number, die: number, plus = 0) =>
  `${count}d${die}${plus ? ` ${plus < 0 ? '−' : '+'} ${Math.abs(plus)}` : ''}`

/** How many times its own dice (or beams) a cantrip has at a character level. */
const cantripTier = (characterLevel: number) =>
  1 + [5, 11, 17].filter((level) => characterLevel >= level).length

/** The cantrips that send more beams with your level, where the others grow their dice. */
const BEAMS: ReadonlySet<string> = new Set(['eldritch_blast'])

const plural = (count: number, noun: string) => `${noun}${count === 1 ? '' : 's'}`

/** What else a slot level decides, next to the dice: how many targets, how long, how strong. */
function slotFacts(spell: LeveledSpell & { duration: string }, level: number): SpellNumber[] {
  const growth = slotGrowth(spell)
  const above = level - spell.level
  switch (growth?.kind) {
    case 'darts':
      return [{ value: String(growth.count + above), says: plural(growth.count + above, 'dart') }]
    case 'targets':
      return [
        { value: String(growth.count + above), says: plural(growth.count + above, growth.noun) },
      ]
    case 'flat': {
      const amount = String(growth.amount + above * growth.more)
      return [
        { value: amount, says: 'temporary hit points' },
        { value: amount, says: 'damage back', when: 'When a melee attack hits you' },
      ]
    }
    case 'either':
      return above > 0
        ? [{ value: `+${above * growth.more}d${growth.die}`, says: growth.of, roll: true }]
        : []
    case 'ends':
      return [{ value: `Level ${level}`, says: 'spells and lower end by themselves' }]
    case 'summons':
      return [
        { value: String(growth.ac[0] + level * growth.ac[1]), says: 'Armour Class' },
        { value: String(growth.hp[0] + level * growth.hp[1]), says: 'hit points' },
      ]
    case 'dice':
      return []
    case undefined:
  }
  // A longer duration: "Lasts up to 8 hours", next to the printed one at its own level.
  const steps = atSlotLevel(spell, level) ?? atSlotLevel(spell, level + 1)
  if (steps?.startsWith('Lasts ')) {
    const time = /\d+ \w+/.exec(atSlotLevel(spell, level) ?? spell.duration)?.[0]
    return time ? [{ value: time, says: LONGEST }] : []
  }
  return []
}

/**
 * The numbers of a spell cast at a level, the dice first. `modifier` is the caster's spellcasting
 * modifier, and a cantrip goes by the character's level.
 */
export function spellNumbers(
  key: string,
  spell: LeveledSpell & { duration: string },
  level: number,
  { modifier = 0, characterLevel = 1 }: { modifier?: number; characterLevel?: number } = {},
): SpellNumber[] {
  const above = Math.max(0, level - spell.level)
  const tier = spell.level === 0 ? cantripTier(characterLevel) : 1
  const beams = BEAMS.has(key)
  const rules = SPELL_ROLLS[key]
  const facts = slotFacts(spell, level)
  if (!rules) {
    const growth = slotGrowth(spell)
    const does = growth?.kind === 'dice' ? atSlotLevel(spell, level, modifier) : undefined
    const [, value, says] = /^(\d+d\d+(?: [+−] \d+)?) (.+)$/.exec(does ?? '') ?? []
    if (value && says) return [{ value, says, roll: true }, ...facts]
    // A gain worded in a way of its own is said in its own words.
    const words = facts.length || growth ? undefined : atSlotLevel(spell, level, modifier)
    return words ? [{ says: words }] : facts
  }
  const rolls = rules.map(
    ({ count, die, plus = 0, more = 0, morePlus = 0, says, when, fixed }): SpellNumber => ({
      value: diceText(
        (count + above * more) * (beams || fixed ? 1 : tier),
        die,
        (plus === 'casting' ? modifier : plus) + above * morePlus,
      ),
      says,
      ...(when ? { when } : {}),
      roll: true,
    }),
  )
  return beams
    ? [...rolls, { value: String(tier), says: plural(tier, 'beam'), when: 'Roll to hit for each' }]
    : [...rolls, ...facts]
}

/** A cantrip's text with the dice of the character's level in it, or undefined at the first. */
export function cantripTextAt(
  key: string,
  text: Content,
  characterLevel: number,
): Content | undefined {
  const tier = cantripTier(characterLevel)
  const rule = SPELL_ROLLS[key]?.[0]
  if (tier === 1 || !rule || rule.fixed || BEAMS.has(key)) return undefined
  const [printed, now] = [`${rule.count}d${rule.die}`, `${rule.count * tier}d${rule.die}`]
  return text.map((paragraph, index) =>
    // Its later paragraphs say how it grows, as printed.
    index > 0
      ? paragraph
      : paragraph.map((part) => (typeof part === 'string' ? part.replace(printed, now) : part)),
  )
}

const DICE = /^\+?(\d+)d(\d+)(?: ([+−]) (\d+))?$/
const COUNTED = /^(?:Level )?(\d+)(?: (\w+?)s?)?$/

const by = (difference: number, unit = '') =>
  `${difference < 0 ? '−' : '+'}${Math.abs(difference)}${unit}`

/**
 * What changed between two numbers, as the sheet writes it next to the new one: "+1d8", "−2",
 * "+3 hours". Undefined when nothing did, and empty when they can't be told apart by a number.
 */
export function numberChange(
  before: string | undefined,
  now: string | undefined,
): string | undefined {
  if (before === now) return undefined
  const [from, to] = [DICE.exec(before ?? ''), DICE.exec(now ?? '')]
  if (from && to && from[2] === to[2]) {
    const dice = Number(to[1]) - Number(from[1])
    const plusOf = (match: RegExpExecArray) =>
      match[4] ? Number(match[4]) * (match[3] === '−' ? -1 : 1) : 0
    const plus = plusOf(to) - plusOf(from)
    return [dice ? by(dice, `d${to[2]}`) : '', plus ? by(plus) : ''].filter(Boolean).join(' ')
  }
  const [less, more] = [COUNTED.exec(before ?? ''), COUNTED.exec(now ?? '')]
  if (less && more && less[2] === more[2]) {
    const difference = Number(more[1]) - Number(less[1])
    const unit = more[2] ? ` ${plural(Math.abs(difference), more[2])}` : ''
    return by(difference, unit)
  }
  return ''
}

/** One line of what to roll, with what changed in it since the level picked before. */
export type ChangedNumber = SpellNumber & { change?: string }

/** The numbers at the level picked, each with what is different from the ones shown before. */
export const changedNumbers = (
  before: readonly SpellNumber[],
  now: readonly SpellNumber[],
): ChangedNumber[] =>
  now.map((number, index) => {
    const was = before[index]
    const change = was ? numberChange(was.value, number.value) : ''
    return change === undefined && was?.says === number.says
      ? number
      : { ...number, change: change ?? '' }
  })

/** Whether two levels of a spell differ in any number. */
export const differs = (before: readonly SpellNumber[], now: readonly SpellNumber[]) =>
  before.length !== now.length ||
  changedNumbers(before, now).some(({ change }) => change !== undefined)

/** The dice in a line of rules text, with what is added to them. */
const DICE_IN_TEXT = /(\d+d\d+(?: \+ \d+)?)/

/** A line of rules text cut where dice stand in it: every second part is dice. */
export const cutAtDice = (text: string): string[] => text.split(DICE_IN_TEXT)

/** Whether dice in the text are ones the player rolls: "2d8" in the text is their "2d8 + 4". */
export const rolledDice = (numbers: readonly SpellNumber[], dice: string) =>
  numbers.some(({ roll, value }) => roll && value?.split(' ')[0] === dice.split(' ')[0])
