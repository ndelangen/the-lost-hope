import type { EffectSaveMoment } from '#/definitions/status-effect'

import { ON_YOU } from '../../convex/model'
import { concentrationDc } from './concentration'
import type { AbilityId } from './rules'

/**
 * The rules of the player sheet at `/play`: what a player's taps do to their character.
 * Everything here is a pure change to the character's live state; the dice are rolled at the
 * table and only their results are told to the sheet. The live store keeps the state
 * (`player-sheet-store.ts` turns one into the other).
 */

/** In nav order. */
export const PLAY_TABS = ['combat', 'roleplay', 'bag', 'rest'] as const
export type PlayTab = (typeof PLAY_TABS)[number]

export const COINS = ['pp', 'gp', 'sp', 'cp'] as const
export type Coin = (typeof COINS)[number]
export const COIN_NAMES: Record<Coin, string> = {
  pp: 'Platinum',
  gp: 'Gold',
  sp: 'Silver',
  cp: 'Copper',
}

/** You can be attuned to this many magic items at once. */
export const ATTUNEMENT_LIMIT = 3

/** What an effect is, by reference: every effect is prepped in the campaign data or the library. */
export type EffectAbout = { kind: 'condition' | 'spell' | 'ability' | 'effect'; key: string }

/**
 * Something on the character right now: a condition, a spell's blessing, a lasting ability. The
 * store keeps its id, `about` and who put it there; the rest is read from what `about` names.
 */
export type PlayEffect = {
  /** Unique on the sheet; whoever adds the effect makes it up. */
  id: string
  name: string
  duration: string
  /** Who put it there. Effects from the DM arrive by themselves. */
  by: 'dm' | 'you'
  about: EffectAbout
  /** Conditions it puts on you beside its own text, as rule keys: a spell that knocks you prone. */
  conditions?: readonly string[]
  /** What it does, when no rule, spell or ability explains it. */
  text?: string
  /** The saving throw you repeat to shake it off, in the DM tool's words for when. */
  repeatSave?: { moments: readonly EffectSaveMoment[]; ability: AbilityId; dc?: number }
}

/** The conditions an effect puts on you, as rule keys. */
export const conditionsOf = (effect: Pick<PlayEffect, 'about' | 'conditions'>): readonly string[] =>
  effect.about?.kind === 'condition'
    ? [effect.about.key, ...(effect.conditions ?? [])]
    : (effect.conditions ?? [])

/** Whether any effect on you carries one of these conditions. */
export const hasCondition = (effects: readonly PlayEffect[], ...keys: string[]) =>
  effects.some((effect) => conditionsOf(effect).some((key) => keys.includes(key)))

/** The conditions that leave you Incapacitated: no actions, and your concentration ends. */
export const INCAPACITATING = [
  'incapacitated',
  'paralyzed',
  'petrified',
  'stunned',
  'unconscious',
] as const

/** Exhaustion runs from 1 to 6; at 6 you die. */
export const MAX_EXHAUSTION = 6

/**
 * A creature at your side: the slot it was summoned with (0 for one you keep), the damage it
 * took, its spent uses.
 */
export type CompanionState = { level: number; damage: number; spent: Record<string, number> }

/**
 * Some of one item, in a container: `in` is `ON_YOU` or the id of the entry it is in. An item that
 * holds things is a container: an entry of its own, one item, with an id of its own.
 */
export type BagEntry = { id: string; item: string; in: string; count: number; attuned?: true }

export { ON_YOU }

type Concentration = {
  spell: string
  level: number
  /** The id of the effect it keeps on you, when you cast it on yourself. */
  effect?: string
}

export type PlayState = {
  hp: number
  temp: number
  /** Death saves so far, while at 0 HP and not stable. */
  dying?: { successes: number; failures: number }
  stable: boolean
  dead: boolean
  /** Spent spell slots, by slot level. */
  spentSlots: Record<number, number>
  /** Spent Pact Magic slots. */
  spentPact: number
  /** Spent uses, by the key of the limited thing. */
  spentUses: Record<string, number>
  /** Spent points, by the key of the pool. */
  spentPools: Record<string, number>
  /** Spent hit dice, by the size of the die. */
  spentHitDice: Record<number, number>
  /** Heroic Inspiration: you have it or you don't. */
  inspiration: boolean
  /** Exhaustion level, 0 to 6. */
  exhaustion: number
  /** DM tokens: rewards for good play. One buys Advantage on a roll; they are never handed on. */
  dmTokens: number
  /** Curse tokens: the DM cashes one in to make something go wrong. */
  curseTokens: number
  /** The companion: a summoned one while it is at your side, a kept one once something happened to it. */
  companion?: CompanionState
  concentration?: Concentration
  /** Each hit taken while concentrating that still needs its saving throw, oldest first. */
  concentrationChecks?: readonly { damage: number; dc: number }[]
  /** What dropping to 0 HP ended, so staying up at 1 HP after all can give it back. */
  lostConcentration?: Concentration
  effects: PlayEffect[]
  prepared: string[]
  bag: BagEntry[]
  coins: Record<Coin, number>
}

/** Something with a number of uses, and what a short rest gives back of it. */
export type Limited = {
  key: string
  name: string
  max: number
  shortRest: 'all' | 'one' | 'none'
}

export type RulesSpell = {
  key: string
  name: string
  level: number
  concentration: boolean
  /** It lasts rounds or minutes, so a short rest outlasts it. */
  brief?: true
  /** The key of the limited free cast this spell has, if any. */
  freeCast?: string
  /** It is cast without a slot whenever you like, such as Mage Armor through Armor of Shadows. */
  atWill?: true
  /** It can be cast as a ritual: ten minutes longer, no slot. */
  ritual?: true
}

/** The spells one class chooses from, how many it prepares, and whether it may only swap one. */
export type PreparedList = { limit: number; spells: readonly string[]; swapsOne: boolean }

/** What the rules need to know about the character: the limits the state counts against. */
export type PlayRules = {
  maxHp: number
  /** Spell slots by level, level 1 first. */
  slots: readonly number[]
  /** Pact Magic slots: all of one level, back on a short rest. */
  pact?: { level: number; count: number }
  limited: Readonly<Record<string, Limited>>
  pools: Readonly<Record<string, { key: string; name: string; max: number }>>
  /** One entry per die size, for a character with levels in more than one class. */
  hitDice: readonly { count: number; die: number }[]
  /** A feature that gives spell slots back at the end of a short rest, up to so many levels in all. */
  slotRecovery?: { key: string; levels: number }
  /** A long rest gives them Heroic Inspiration. */
  inspiredByRest?: true
  /** What a spent hit die adds to its roll. */
  conModifier: number
  /**
   * The companion and what to call it: summoned by a spell, or kept (a creature of its own that
   * stays with you, such as a wolf).
   */
  companion?: { name: string; spell?: string }
  preparing: readonly PreparedList[]
  spells: Readonly<Record<string, RulesSpell>>
}

/** A rested character with nothing on them and nothing in their bag. */
export function freshState(rules: PlayRules): PlayState {
  return {
    hp: rules.maxHp,
    temp: 0,
    stable: false,
    dead: false,
    spentSlots: {},
    spentPact: 0,
    spentUses: {},
    spentPools: {},
    spentHitDice: {},
    inspiration: false,
    exhaustion: 0,
    dmTokens: 0,
    curseTokens: 0,
    effects: [],
    prepared: [],
    bag: [],
    coins: { pp: 0, gp: 0, sp: 0, cp: 0 },
  }
}

/** A change worth saying out loud: the new state and the sentence the undo toast shows. */
export type Change = { state: PlayState; said: string }

const say = (state: PlayState, ...sentences: (string | undefined | false)[]): Change => ({
  state,
  said: sentences.filter(Boolean).join(' '),
})

const clamp = (value: number, max: number) => Math.max(0, Math.min(max, value))

export const slotsLeft = (state: PlayState, rules: PlayRules, level: number) =>
  (rules.slots[level - 1] ?? 0) - (state.spentSlots[level] ?? 0)
export const pactLeft = (state: PlayState, rules: PlayRules) =>
  (rules.pact?.count ?? 0) - state.spentPact
export const usesLeft = (state: PlayState, rules: PlayRules, key: string) =>
  (rules.limited[key]?.max ?? 0) - (state.spentUses[key] ?? 0)
export const poolLeft = (state: PlayState, rules: PlayRules, key: string) =>
  (rules.pools[key]?.max ?? 0) - (state.spentPools[key] ?? 0)
export const hitDiceLeft = (state: PlayState, rules: PlayRules, die: number) =>
  (rules.hitDice.find((dice) => dice.die === die)?.count ?? 0) - (state.spentHitDice[die] ?? 0)
export const attunedCount = (state: PlayState) => state.bag.filter((entry) => entry.attuned).length

const spellName = (rules: PlayRules, key: string) => rules.spells[key]?.name ?? key

// --- Hit points ---------------------------------------------------------------------------------

/** What the HP pad's Damage button would leave: temp HP soak the hit first. */
export function hpAfterDamage(state: PlayState, amount: number) {
  return Math.max(0, state.hp - Math.max(0, amount - state.temp))
}

/** Whether a hit kills outright: what is left of it past 0 HP is at least your hit point maximum. */
export const killsOutright = (state: PlayState, rules: PlayRules, amount: number) =>
  !state.dead && amount - state.temp - state.hp >= rules.maxHp

/**
 * Damage eats temp HP first. Dropping to 0 HP starts death saves and ends concentration; damage
 * at 0 HP is a failed death save (stable or not), two for a critical hit, and damage while
 * concentrating asks for a Constitution save, one for every hit. Damage enough to kill outright
 * leaves no death saves.
 */
export function takeDamage(
  state: PlayState,
  rules: PlayRules,
  amount: number,
  critical = false,
): Change {
  if (state.dead || amount <= 0) return say(state)
  const soaked = Math.min(state.temp, amount)
  const rest = amount - soaked
  const hurt = { ...state, temp: state.temp - soaked }
  const took = `You took ${amount} damage.`
  const killed = killsOutright(state, rules, amount)
  const outright = `That is ${rules.maxHp} or more past 0 HP, so you die outright.`
  if (state.hp === 0) {
    if (rest === 0) return say(hurt, took, 'Your temp HP took it.')
    const before = state.stable ? 0 : (state.dying?.failures ?? 0)
    const failures = Math.min(3, before + (critical ? 2 : 1))
    const successes = state.stable ? 0 : (state.dying?.successes ?? 0)
    return say(
      { ...hurt, stable: false, dying: { successes, failures }, dead: killed || failures >= 3 },
      took,
      killed
        ? outright
        : critical
          ? 'A critical hit at 0 HP is two failed death saves.'
          : 'Damage at 0 HP is a failed death save.',
    )
  }
  const hp = Math.max(0, state.hp - rest)
  if (hp === 0) {
    const { concentration, concentrationChecks: _checks, ...down } = hurt
    return say(
      {
        ...down,
        hp,
        stable: false,
        dead: killed,
        dying: { successes: 0, failures: 0 },
        lostConcentration: concentration,
      },
      took,
      killed ? outright : 'You’re at 0 HP.',
      concentration && `Your concentration on ${spellName(rules, concentration.spell)} ended.`,
    )
  }
  return say(
    {
      ...hurt,
      hp,
      ...(state.concentration
        ? {
            concentrationChecks: [
              ...(state.concentrationChecks ?? []),
              { damage: amount, dc: concentrationDc(amount) },
            ],
          }
        : {}),
    },
    took,
    soaked > 0 && `Temp HP took ${soaked} of it.`,
  )
}

/** Healing without a sentence, for the things that heal as part of something else. */
function healed(state: PlayState, rules: PlayRules, amount: number): PlayState {
  if (state.dead || amount <= 0) return state
  const hp = Math.min(rules.maxHp, state.hp + amount)
  if (state.hp > 0) return { ...state, hp }
  const { dying: _dying, lostConcentration, ...up } = state
  return withoutHeldEffect({ ...up, hp, stable: false }, lostConcentration)
}

/** Any healing gets a character at 0 HP back up and ends the death saves. Not the dead. */
export function heal(state: PlayState, rules: PlayRules, amount: number): Change {
  if (state.dead || amount <= 0) return say(state)
  return say(
    healed(state, rules, amount),
    `You healed ${Math.min(amount, rules.maxHp - state.hp)}.`,
    state.hp === 0 && 'You’re back up.',
  )
}

/** Temp HP don't stack: a new amount replaces the old one. */
export function setTemp(state: PlayState, amount: number): Change {
  return say(
    { ...state, temp: Math.max(0, amount) },
    amount > 0 ? `You have ${amount} temp HP.` : 'Temp HP removed.',
  )
}

// --- Dying --------------------------------------------------------------------------------------

export type DeathRoll = 'success' | 'failure' | 'twenty' | 'one'

/** What a death save is called while the player hides how their saves went. */
export const DEATH_SAVE_NOTED = 'Death save noted.'

/**
 * The d20 a dying character rolls at the start of each turn, as the player read it. A secret one
 * is counted the same, but the sentence (which the undo list keeps) doesn't say how it went.
 */
export function deathSave(state: PlayState, roll: DeathRoll, secret = false): Change {
  if (!state.dying || state.dead) return say(state)
  if (roll === 'twenty') {
    const { dying: _dying, lostConcentration, ...up } = state
    return say(
      withoutHeldEffect({ ...up, hp: 1 }, lostConcentration),
      'A 20!',
      'You’re up with 1 HP.',
    )
  }
  const successes = state.dying.successes + (roll === 'success' ? 1 : 0)
  const failures = Math.min(
    3,
    state.dying.failures + (roll === 'failure' ? 1 : roll === 'one' ? 2 : 0),
  )
  const said = secret
    ? DEATH_SAVE_NOTED
    : roll === 'success'
      ? 'Death save: success.'
      : roll === 'one'
        ? 'A 1: two failures.'
        : 'Death save: failure.'
  if (failures >= 3) return say({ ...state, dying: { successes, failures }, dead: true }, said)
  if (successes >= 3) {
    const { dying: _dying, ...rest } = state
    return say({ ...rest, stable: true }, said, 'You’re stable.')
  }
  return say({ ...state, dying: { successes, failures } }, said)
}

/** A death marked by a mis-tap: back to the death saves, with two failures at most. */
export function undoDeath(state: PlayState): Change {
  if (!state.dead) return say(state)
  return say(
    {
      ...state,
      dead: false,
      dying: {
        successes: state.dying?.successes ?? 0,
        failures: Math.min(2, state.dying?.failures ?? 0),
      },
    },
    'Back to your death saves.',
  )
}

/**
 * A feature such as Relentless Endurance: you drop to 1 HP instead of 0. Because you never hit 0,
 * the concentration that dropping ended is yours again.
 */
export function dropToOneInstead(state: PlayState, rules: PlayRules, key: string): Change {
  if (state.hp !== 0 || state.dead || usesLeft(state, rules, key) <= 0) return say(state)
  const { dying: _dying, lostConcentration, ...up } = state
  return say(
    {
      ...up,
      hp: 1,
      stable: false,
      spentUses: { ...state.spentUses, [key]: (state.spentUses[key] ?? 0) + 1 },
      ...(lostConcentration ? { concentration: lostConcentration } : {}),
    },
    `${rules.limited[key]!.name}: you’re at 1 HP.`,
    lostConcentration &&
      `You never hit 0, so you’re still concentrating on ${spellName(rules, lostConcentration.spell)}.`,
  )
}

// --- Concentration ------------------------------------------------------------------------------

/**
 * Without what the spell you held put on you, once your concentration on it is over. The same
 * spell from someone else stays: that one is theirs to hold.
 */
function withoutHeldEffect(state: PlayState, held: Concentration | undefined): PlayState {
  if (!held?.effect || !state.effects.some(({ id }) => id === held.effect)) return state
  return { ...state, effects: state.effects.filter(({ id }) => id !== held.effect) }
}

/** The player made the oldest saving throw they owed. */
export function keepConcentration(state: PlayState): PlayState {
  const { concentrationChecks: [, ...owed] = [], ...rest } = state
  return owed.length ? { ...rest, concentrationChecks: owed } : rest
}

/** Concentration ends: by choice, or by a failed save. */
export function endConcentration(state: PlayState, rules: PlayRules, lost: boolean): Change {
  if (!state.concentration) return say(state)
  const { concentration, concentrationChecks: _checks, ...rest } = state
  const name = spellName(rules, concentration.spell)
  return say(
    withoutHeldEffect(rest, concentration),
    lost ? `Your concentration on ${name} ended.` : `You stopped concentrating on ${name}.`,
  )
}

// --- Casting ------------------------------------------------------------------------------------

/** Cast whenever you like, without a slot: a cantrip, or a spell a feature made free. */
const isAtWill = (spell: RulesSpell) => Boolean(spell.atWill) || spell.level === 0

export type CastOption = {
  kind: 'free' | 'ritual' | 'pact' | 'slot'
  level: number
  left: number
  max: number
}

/**
 * The ways to pay for a spell right now: its free cast first, then as a ritual, then a Pact Magic
 * slot (back on a short rest, so cheaper than a spell slot), then each slot level that fits. A
 * ritual is always there, but takes ten minutes longer.
 */
export function castOptions(state: PlayState, rules: PlayRules, spellKey: string): CastOption[] {
  const spell = rules.spells[spellKey]
  if (!spell) return []
  const free: CastOption[] = isAtWill(spell)
    ? [{ kind: 'free', level: spell.level, left: 1, max: 1 }]
    : spell.freeCast
      ? [
          {
            kind: 'free',
            level: spell.level,
            left: usesLeft(state, rules, spell.freeCast),
            max: rules.limited[spell.freeCast]?.max ?? 0,
          },
        ]
      : []
  const ritual: CastOption[] = spell.ritual
    ? [{ kind: 'ritual', level: spell.level, left: 1, max: 1 }]
    : []
  const pact: CastOption[] =
    rules.pact && spell.level > 0 && spell.level <= rules.pact.level
      ? [
          {
            kind: 'pact',
            level: rules.pact.level,
            left: pactLeft(state, rules),
            max: rules.pact.count,
          },
        ]
      : []
  const slots = rules.slots.flatMap((max, index): CastOption[] =>
    spell.level > 0 && index + 1 >= spell.level
      ? [{ kind: 'slot', level: index + 1, left: slotsLeft(state, rules, index + 1), max }]
      : [],
  )
  return [...free, ...ritual, ...pact, ...slots]
}

/**
 * The cheapest way that still works: the free cast, else the lowest slot left. In a fight a
 * ritual is no way at all, so it is never the suggestion.
 */
export function suggestedCast(options: readonly CastOption[]) {
  return options.find((option) => option.left > 0 && option.kind !== 'ritual')
}

/**
 * Cast a spell: spend the free cast or the slot, and start concentrating when the spell asks.
 * `onYou` puts the spell on yourself; casting it again replaces the one that was there.
 */
export function cast(
  state: PlayState,
  rules: PlayRules,
  spellKey: string,
  kind: CastOption['kind'],
  level: number,
  onYou?: { id: string; duration: string },
): Change {
  const spell = rules.spells[spellKey]
  const option = castOptions(state, rules, spellKey).find(
    (candidate) => candidate.kind === kind && candidate.level === level,
  )
  if (!spell || !option || option.left <= 0) return say(state)
  const spent: PlayState =
    kind === 'ritual' || (kind === 'free' && isAtWill(spell))
      ? state
      : kind === 'free'
        ? {
            ...state,
            spentUses: {
              ...state.spentUses,
              [spell.freeCast!]: (state.spentUses[spell.freeCast!] ?? 0) + 1,
            },
          }
        : kind === 'pact'
          ? { ...state, spentPact: state.spentPact + 1 }
          : {
              ...state,
              spentSlots: { ...state.spentSlots, [level]: (state.spentSlots[level] ?? 0) + 1 },
            }
  const summons = rules.companion?.spell === spellKey
  const summoned: PlayState = summons
    ? { ...spent, companion: { level, damage: 0, spent: {} } }
    : spent
  // A new concentration ends the old one, and what that spell had on you.
  const cleared = spell.concentration ? withoutHeldEffect(summoned, state.concentration) : summoned
  const paid = onYou ? spellOnYou(cleared, spellKey, spell.name, onYou) : cleared
  // What is left of what was spent, so the count is known without scrolling back to the slots.
  const left = option.left - 1
  const slot = kind === 'pact' ? `level ${level} Pact Magic slot` : `level ${level} slot`
  const said = [
    kind === 'ritual'
      ? `You cast ${spell.name} as a ritual: ten minutes longer, no slot.`
      : kind === 'free'
        ? isAtWill(spell)
          ? `You cast ${spell.name} for free.`
          : left
            ? `You cast ${spell.name} for free: ${left} of ${option.max} free casts left.`
            : `You cast ${spell.name} for free. That free cast is spent.`
        : left
          ? `You cast ${spell.name} with a ${slot}: ${left} of ${option.max} left.`
          : `You cast ${spell.name} with your last ${slot}.`,
    summons ? `${rules.companion!.name} is at your side.` : '',
  ]
    .filter(Boolean)
    .join(' ')
  if (!spell.concentration) return say(paid, said)
  const before = state.concentration && spellName(rules, state.concentration.spell)
  const { concentrationChecks: _checks, ...rest } = paid
  return say(
    { ...rest, concentration: { spell: spellKey, level, ...(onYou ? { effect: onYou.id } : {}) } },
    said,
    before
      ? `Your concentration on ${before} ended; you’re now concentrating on ${spell.name}.`
      : `You’re concentrating on ${spell.name}.`,
  )
}

// --- Counts fixed by hand -----------------------------------------------------------------------

/** Spend one (positive) or take one back (negative), to fix a miscount. */
export function adjustSlot(
  state: PlayState,
  rules: PlayRules,
  level: number,
  by: number,
): PlayState {
  const spent = clamp((state.spentSlots[level] ?? 0) + by, rules.slots[level - 1] ?? 0)
  return { ...state, spentSlots: { ...state.spentSlots, [level]: spent } }
}

export function adjustPact(state: PlayState, rules: PlayRules, by: number): PlayState {
  return { ...state, spentPact: clamp(state.spentPact + by, rules.pact?.count ?? 0) }
}

export function adjustUses(state: PlayState, rules: PlayRules, key: string, by: number): PlayState {
  const spent = clamp((state.spentUses[key] ?? 0) + by, rules.limited[key]?.max ?? 0)
  return { ...state, spentUses: { ...state.spentUses, [key]: spent } }
}

export function adjustHitDice(
  state: PlayState,
  rules: PlayRules,
  die: number,
  by: number,
): PlayState {
  const count = rules.hitDice.find((dice) => dice.die === die)?.count ?? 0
  return {
    ...state,
    spentHitDice: {
      ...state.spentHitDice,
      [die]: clamp((state.spentHitDice[die] ?? 0) + by, count),
    },
  }
}

/**
 * One slot or use back, said out loud: for a feature that returns one (Magical Cunning, a
 * Pearl of Power), and for the tap that should not have happened.
 */
export function regain(
  state: PlayState,
  rules: PlayRules,
  what: { slot: number } | { use: string } | { pact: true },
): Change {
  if ('pact' in what) {
    if (!state.spentPact) return say(state)
    return say(adjustPact(state, rules, -1), 'One Pact Magic slot is back.')
  }
  if ('slot' in what) {
    if (!state.spentSlots[what.slot]) return say(state)
    return say(adjustSlot(state, rules, what.slot, -1), `One level ${what.slot} slot is back.`)
  }
  const limited = rules.limited[what.use]
  if (!limited || !state.spentUses[what.use]) return say(state)
  return say(adjustUses(state, rules, what.use, -1), `One use of ${limited.name} is back.`)
}

// --- Inspiration and exhaustion -----------------------------------------------------------------

/** The DM awards Heroic Inspiration out loud; the player notes it on their sheet. */
export function gainInspiration(state: PlayState): Change {
  if (state.inspiration) return say(state)
  return say({ ...state, inspiration: true }, 'You have Heroic Inspiration.')
}

export function spendInspiration(state: PlayState): Change {
  if (!state.inspiration) return say(state)
  return say({ ...state, inspiration: false }, 'You used your Heroic Inspiration.')
}

/** A level of exhaustion more or less, between none and the last one. */
export function adjustExhaustion(state: PlayState, by: 1 | -1): Change {
  const exhaustion = clamp(state.exhaustion + by, MAX_EXHAUSTION)
  if (exhaustion === state.exhaustion) return say(state)
  return say(
    { ...state, exhaustion },
    exhaustion ? `Your exhaustion is ${exhaustion}.` : 'Your exhaustion is gone.',
    exhaustion === MAX_EXHAUSTION && 'At level 6 you die: tell your DM.',
  )
}

/** One more token, or a curse token less: the player keeps their own count. */
export function adjustTokens(
  state: PlayState,
  kind: 'dmTokens' | 'curseTokens',
  by: 1 | -1,
): Change {
  const count = Math.max(0, state[kind] + by)
  if (count === state[kind]) return say(state)
  const name = kind === 'dmTokens' ? 'DM token' : 'curse token'
  return say({ ...state, [kind]: count }, `You have ${count} ${name}${count === 1 ? '' : 's'}.`)
}

/** A DM token buys Advantage on one roll. */
export function spendDmToken(state: PlayState): Change {
  if (state.dmTokens < 1) return say(state, 'You have no DM tokens.')
  const dmTokens = state.dmTokens - 1
  return say(
    { ...state, dmTokens },
    'You spent a DM token: roll with Advantage.',
    `${dmTokens} left.`,
  )
}

// --- Companion ----------------------------------------------------------------------------------

/** The companion as it is now: a kept one is at your side, unhurt, until the state says otherwise. */
export function companionNow(state: PlayState, rules: PlayRules): CompanionState | undefined {
  if (state.companion) return state.companion
  return rules.companion && !rules.companion.spell ? { level: 0, damage: 0, spent: {} } : undefined
}

/**
 * Damage to the companion. At 0 hit points a summoned one disappears until it is summoned again;
 * a kept one stays down at 0.
 */
export function hurtCompanion(
  state: PlayState,
  rules: PlayRules,
  amount: number,
  maxHp: number,
): Change {
  const companion = companionNow(state, rules)
  if (!companion || amount <= 0) return say(state)
  const name = rules.companion?.name ?? 'Your companion'
  const damage = Math.min(maxHp, companion.damage + amount)
  if (damage >= maxHp && !rules.companion?.spell)
    return say(
      { ...state, companion: { ...companion, damage } },
      `${name} took ${amount} damage and is at 0 HP.`,
    )
  if (damage >= maxHp) {
    const { companion: _gone, ...rest } = state
    return say(rest, `${name} took ${amount} damage, dropped to 0 HP and disappeared.`)
  }
  return say({ ...state, companion: { ...companion, damage } }, `${name} took ${amount} damage.`)
}

export function healCompanion(state: PlayState, rules: PlayRules, amount: number): Change {
  const companion = companionNow(state, rules)
  if (!companion || amount <= 0 || companion.damage === 0) return say(state)
  const back = Math.min(amount, companion.damage)
  return say(
    { ...state, companion: { ...companion, damage: companion.damage - back } },
    `${rules.companion?.name ?? 'Your companion'} healed ${back}.`,
  )
}

export function dismissCompanion(state: PlayState, rules: PlayRules): Change {
  if (!state.companion) return say(state)
  const { companion: _gone, ...rest } = state
  return say(
    rest,
    `${rules.companion?.name ?? 'Your companion'} is gone until you summon it again.`,
  )
}

/** Spend one (positive) or take one back (negative) of something the companion can run out of. */
export function adjustCompanionUse(
  state: PlayState,
  rules: PlayRules,
  key: string,
  max: number,
  by: number,
): PlayState {
  const companion = companionNow(state, rules)
  if (!companion) return state
  const spent = clamp((companion.spent[key] ?? 0) + by, max)
  return { ...state, companion: { ...companion, spent: { ...companion.spent, [key]: spent } } }
}

// --- Abilities and pools ------------------------------------------------------------------------

/** Use a limited ability. One that lingers shows under "On you right now" for as long as it says. */
export function spendUse(
  state: PlayState,
  rules: PlayRules,
  key: string,
  /** What spends it, where several abilities share the uses. */
  name = rules.limited[key]?.name,
  lingers?: { id: string; duration: string; about: EffectAbout },
): Change {
  const limited = rules.limited[key]
  if (!limited || !name || usesLeft(state, rules, key) <= 0) return say(state)
  const used = adjustUses(state, rules, key, 1)
  return say(
    lingers
      ? addEffect(used, {
          id: lingers.id,
          name,
          duration: lingers.duration,
          by: 'you',
          about: lingers.about,
        })
      : used,
    `You used ${name}.`,
  )
}

/** Spend points from a healing pool on yourself or on someone else. */
export function spendPool(
  state: PlayState,
  rules: PlayRules,
  key: string,
  points: number,
  target: 'self' | 'other',
): Change {
  const pool = rules.pools[key]
  const amount = Math.min(points, poolLeft(state, rules, key))
  if (!pool || amount <= 0 || (target === 'self' && state.dead)) return say(state)
  const spent = {
    ...state,
    spentPools: { ...state.spentPools, [key]: (state.spentPools[key] ?? 0) + amount },
  }
  return target === 'self'
    ? say(healed(spent, rules, amount), `${pool.name}: you healed yourself ${amount}.`)
    : say(spent, `${pool.name}: you spent ${amount} points on someone else.`)
}

/** Lay on Hands' other use: 5 points end the Poisoned condition, yours when you have it. */
export const CURE_POISON_COST = 5

export function curePoison(state: PlayState, rules: PlayRules, key: string): Change {
  const pool = rules.pools[key]
  if (!pool || poolLeft(state, rules, key) < CURE_POISON_COST) return say(state)
  const poisoned = state.effects.find(isPoisoned)
  return say(
    {
      ...state,
      spentPools: { ...state.spentPools, [key]: (state.spentPools[key] ?? 0) + CURE_POISON_COST },
      effects: poisoned ? state.effects.filter((effect) => effect !== poisoned) : state.effects,
    },
    `${pool.name}: you spent ${CURE_POISON_COST} points to end Poisoned.`,
    poisoned && 'You’re no longer Poisoned.',
  )
}

export const isPoisoned = (effect: PlayEffect) => conditionsOf(effect).includes('poisoned')

// --- Effects ------------------------------------------------------------------------------------

/** An id for an effect the player adds: unique across every device that changes the sheet. */
export const newEffectId = () =>
  `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`

export function addEffect(state: PlayState, effect: PlayEffect): PlayState {
  return { ...state, effects: [...state.effects, effect] }
}

/**
 * The player marks a condition on themselves; it stays until they say it ended. One that leaves
 * them Incapacitated ends their concentration.
 */
export function addCondition(
  state: PlayState,
  rules: PlayRules,
  id: string,
  key: string,
  name: string,
): Change {
  const effect: PlayEffect = {
    id,
    name,
    duration: 'until you remove it',
    by: 'you',
    about: { kind: 'condition', key },
  }
  const ended = hasCondition([effect], ...INCAPACITATING)
    ? endConcentration(state, rules, true)
    : say(state)
  return say(addEffect(ended.state, effect), `You’re ${name}.`, ended.said)
}

/**
 * A spell on you, by your own hand: the one you cast, or a friend's you noted down. One that
 * needs no concentration replaces itself; one that does belongs to whoever holds it.
 */
function spellOnYou(
  state: PlayState,
  key: string,
  name: string,
  { id, duration }: { id: string; duration: string },
): PlayState {
  const again = ({ by, about }: PlayEffect) =>
    by === 'you' && about.kind === 'spell' && about.key === key
  const others = duration.startsWith('Concentration')
    ? state.effects
    : state.effects.filter((effect) => !again(effect))
  return addEffect(
    { ...state, effects: others },
    {
      id,
      name,
      duration,
      by: 'you',
      about: { kind: 'spell', key },
    },
  )
}

/** The player notes a spell someone else put on them. */
export function addSpellEffect(
  state: PlayState,
  key: string,
  name: string,
  how: { id: string; duration: string },
): Change {
  return say(spellOnYou(state, key, name, how), `${name} is on you.`)
}

export function endEffect(state: PlayState, id: string): Change {
  const effect = state.effects.find((candidate) => candidate.id === id)
  if (!effect) return say(state)
  return say(
    { ...state, effects: state.effects.filter((candidate) => candidate !== effect) },
    `${effect.name} ended.`,
  )
}

// --- Prepared spells ----------------------------------------------------------------------------

/** The prepared spells of one class. */
export const preparedIn = (state: Pick<PlayState, 'prepared'>, list: PreparedList) =>
  list.spells.filter((key) => state.prepared.includes(key))

/**
 * Whether a spell can be ticked or unticked now. A class picks freely until its list is full; one
 * that may only swap one then needs a swap: `swapping` is what was prepared when it began.
 */
export function canToggle(
  state: Pick<PlayState, 'prepared'>,
  list: PreparedList,
  key: string,
  swapping?: readonly string[],
): boolean {
  const picked = preparedIn(state, list)
  if (!picked.includes(key)) return picked.length < list.limit
  if (!list.swapsOne) return true
  if (!swapping) return picked.length < list.limit
  return !swapping.includes(key) || swapping.every((before) => picked.includes(before))
}

/** Tick or untick a prepared spell. Ticking past its class's limit does nothing. */
export function togglePrepared(state: PlayState, rules: PlayRules, spellKey: string): PlayState {
  if (state.prepared.includes(spellKey))
    return { ...state, prepared: state.prepared.filter((key) => key !== spellKey) }
  const list = rules.preparing.find(({ spells }) => spells.includes(spellKey))
  if (!list || preparedIn(state, list).length >= list.limit) return state
  return { ...state, prepared: [...state.prepared, spellKey] }
}

// --- Bag ----------------------------------------------------------------------------------------

export function adjustCoin(state: PlayState, coin: Coin, by: number): PlayState {
  return { ...state, coins: { ...state.coins, [coin]: Math.max(0, state.coins[coin] + by) } }
}

/** A bigger amount at once. You can't spend more than you have. */
export function changeCoins(state: PlayState, coin: Coin, amount: number): Change {
  const name = COIN_NAMES[coin].toLowerCase()
  if (amount < 0 && -amount > state.coins[coin])
    return say(state, `You only have ${state.coins[coin]} ${name}.`)
  return say(
    adjustCoin(state, coin, amount),
    amount > 0 ? `You got ${amount} ${name}.` : `You spent ${-amount} ${name}.`,
  )
}

/** A stack of an item in a container: two devices adding it to the same place add to one stack. */
export const stackId = (item: string, into: string) => `${into}/${item}`

/** What a catalogue item is to a bag: one of a kind, a container, or neither. */
export type ItemKind = { unique?: boolean; container?: boolean }

/** The containers an entry is in, from the one holding it out to the character. */
function outward(state: PlayState, id: string): string[] {
  const path: string[] = []
  for (let at = state.bag.find((entry) => entry.id === id)?.in; at && at !== ON_YOU;) {
    path.push(at)
    at = state.bag.find((entry) => entry.id === at)?.in
  }
  return path
}

/** How many of an item the character has, in all their containers. */
export const countOf = (state: PlayState, item: string) =>
  state.bag.reduce((sum, entry) => (entry.item === item ? sum + entry.count : sum), 0)

/** What is right inside a container: `ON_YOU`, or a container entry's id. */
export const inside = (state: PlayState, container: string) =>
  state.bag.filter((entry) => entry.in === container)

/**
 * One more of an item from the catalogue, into a container; a new entry goes on top. A container
 * is a new entry each time, with the id given. A unique item the character already has stays
 * where it is: `where` names the container it is in, for the toast.
 */
export function addItem(
  state: PlayState,
  item: string,
  name: string,
  into: { id: string; name: string },
  kind: ItemKind & { newId: string },
  where: (container: string) => string,
): Change {
  const held = kind.unique ? state.bag.find((entry) => entry.item === item) : undefined
  if (held) return say(state, `You already have ${name}, ${where(held.in)}.`)
  const id = kind.container ? kind.newId : stackId(item, into.id)
  const has = state.bag.some((entry) => entry.id === id)
  return say(
    {
      ...state,
      bag: has
        ? state.bag.map((entry) => (entry.id === id ? { ...entry, count: entry.count + 1 } : entry))
        : [{ id, item, in: into.id, count: 1 }, ...state.bag],
    },
    into.id === ON_YOU ? `Added ${name}.` : `Added ${name} to ${into.name}.`,
  )
}

/** Take an entry out of the bag. A container goes only once it is empty. */
export function removeItem(state: PlayState, id: string, name: string, bag = 'your bag'): Change {
  if (inside(state, id).length) return say(state, `Empty ${name} first.`)
  return say(
    { ...state, bag: state.bag.filter((entry) => entry.id !== id) },
    `${name} is out of ${bag}.`,
  )
}

/**
 * Use one of an item up: it leaves the bag, and what the player rolled for it heals them. One on
 * them goes first. With no roll it went to someone else, or does something the sheet doesn't count.
 */
export function useItem(
  state: PlayState,
  rules: PlayRules,
  item: string,
  name: string,
  rolled?: number,
): Change {
  const entry =
    state.bag.find((candidate) => candidate.item === item && candidate.in === ON_YOU) ??
    state.bag.find((candidate) => candidate.item === item)
  if (!entry) return say(state)
  const bag =
    entry.count > 1
      ? state.bag.map((candidate) =>
          candidate === entry ? { ...entry, count: entry.count - 1 } : candidate,
        )
      : state.bag.filter((candidate) => candidate !== entry)
  const used = { ...state, bag }
  if (!rolled || state.dead) return say(used, `You used one ${name}.`)
  return say(
    healed(used, rules, rolled),
    `You used one ${name} and healed ${Math.min(rolled, rules.maxHp - state.hp)}.`,
    state.hp === 0 && 'You’re back up.',
  )
}

/** One more or one less of an item, never below one: taking the last one out is `removeItem`. */
export function adjustItem(state: PlayState, id: string, by: number): PlayState {
  return {
    ...state,
    bag: state.bag.map((entry) =>
      entry.id === id ? { ...entry, count: Math.max(1, entry.count + by) } : entry,
    ),
  }
}

/** The containers an entry can move to: not where it is, nor itself or anything inside it. */
export function moveTargets(state: PlayState, id: string, containers: readonly string[]) {
  const entry = state.bag.find((candidate) => candidate.id === id)
  return [ON_YOU, ...containers].filter(
    (target) => target !== entry?.in && target !== id && !outward(state, target).includes(id),
  )
}

/**
 * Move an entry to another container. A container takes what is inside it along; a stack joins
 * one of the same item already there. Attunement goes with the item.
 */
export function moveItem(
  state: PlayState,
  id: string,
  to: { id: string; name: string },
  name: string,
  container: boolean,
  loose = 'onto you',
): Change {
  const moving = state.bag.find((entry) => entry.id === id)
  if (!moving || moving.in === to.id || to.id === id || outward(state, to.id).includes(id))
    return say(state)
  const said = `Moved ${name} ${to.id === ON_YOU ? loose : `to ${to.name}`}.`
  if (container)
    return say(
      {
        ...state,
        bag: state.bag.map((entry) => (entry === moving ? { ...entry, in: to.id } : entry)),
      },
      said,
    )
  const there = state.bag.find((entry) => entry.id === stackId(moving.item, to.id))
  const attuned = moving.attuned || there?.attuned
  const joined: BagEntry = {
    id: stackId(moving.item, to.id),
    item: moving.item,
    in: to.id,
    count: moving.count + (there?.count ?? 0),
    ...(attuned ? { attuned: true as const } : {}),
  }
  const rest = state.bag.filter((entry) => entry !== moving && entry !== there)
  return say({ ...state, bag: [joined, ...rest] }, said)
}

/** Start or end attunement. A fourth attunement does nothing: end one first. */
export function toggleAttunement(state: PlayState, id: string, name: string): Change {
  const entry = state.bag.find((candidate) => candidate.id === id)
  if (!entry || (!entry.attuned && attunedCount(state) >= ATTUNEMENT_LIMIT)) return say(state)
  const { attuned, ...plain } = entry
  return say(
    {
      ...state,
      bag: state.bag.map((candidate) =>
        candidate === entry ? (attuned ? plain : { ...plain, attuned: true }) : candidate,
      ),
    },
    attuned ? `You ended your attunement to ${name}.` : `You’re attuned to ${name}.`,
  )
}

// --- Rests --------------------------------------------------------------------------------------

/** What a spent hit die heals: the roll plus your Constitution modifier, 1 at the least. */
export const hitDieHealing = (rules: PlayRules, rolled: number) =>
  Math.max(1, rolled + rules.conModifier)

/**
 * Spend one hit die of a size on a short rest: the player rolls it and types what the die
 * showed; the sheet adds Constitution.
 */
export function spendHitDie(state: PlayState, rules: PlayRules, die: number, rolled: number) {
  if (state.dead || rolled <= 0 || rolled > die || hitDiceLeft(state, rules, die) <= 0)
    return say(state)
  const rested = healed(
    {
      ...state,
      spentHitDice: { ...state.spentHitDice, [die]: (state.spentHitDice[die] ?? 0) + 1 },
    },
    rules,
    hitDieHealing(rules, rolled),
  )
  return say(rested, `You spent a d${die} and healed ${rested.hp - state.hp}.`)
}

/** What a short rest would give back, for the summary before finishing it. */
export function shortRestReturns(state: PlayState, rules: PlayRules) {
  return Object.values(rules.limited).flatMap((limited) => {
    const spent = state.spentUses[limited.key] ?? 0
    if (limited.shortRest === 'none' || spent === 0) return []
    return [{ limited, back: limited.shortRest === 'all' ? spent : 1 }]
  })
}

/** Slots by level, such as `{ 1: 2 }` for two 1st-level slots. */
export type SlotPick = Readonly<Record<number, number>>

/** The highest slot a slot-recovery feature gives back. */
const MAX_RECOVERED_LEVEL = 5

/**
 * What a feature such as Arcane Recovery can give back now: every way to fill its levels from the
 * spent slots, none of which could take one more. None while it is used up or nothing is spent.
 */
export function slotRecoveries(state: PlayState, rules: PlayRules): SlotPick[] {
  const recovery = rules.slotRecovery
  if (!recovery || usesLeft(state, rules, recovery.key) <= 0) return []
  const picks: SlotPick[] = []
  const fill = (level: number, budget: number, pick: SlotPick) => {
    if (level === 0) {
      const spare = Object.entries(state.spentSlots).some(
        ([key, spent]) => Number(key) <= budget && spent > (pick[Number(key)] ?? 0),
      )
      if (!spare && Object.keys(pick).length) picks.push(pick)
      return
    }
    const most = Math.min(state.spentSlots[level] ?? 0, Math.floor(budget / level))
    for (let count = most; count >= 0; count -= 1)
      fill(level - 1, budget - count * level, count ? { ...pick, [level]: count } : pick)
  }
  fill(MAX_RECOVERED_LEVEL, recovery.levels, {})
  return picks
}

/** Use the feature: the picked slots are back, and it is spent until a long rest. */
export function recoverSlots(state: PlayState, rules: PlayRules, pick: SlotPick): Change {
  const recovery = rules.slotRecovery
  if (!recovery || usesLeft(state, rules, recovery.key) <= 0) return say(state)
  const spentSlots = { ...state.spentSlots }
  for (const [level, count] of Object.entries(pick))
    spentSlots[Number(level)] = Math.max(0, (spentSlots[Number(level)] ?? 0) - count)
  return say(
    { ...adjustUses(state, rules, recovery.key, 1), spentSlots },
    `${rules.limited[recovery.key]!.name}: you got ${slotPickText(pick)} back.`,
  )
}

/** "a level 2 slot and two level 1 slots". */
export const slotPickText = (pick: SlotPick) =>
  Object.entries(pick)
    .toReversed()
    .map(([level, count]) =>
      count === 1 ? `a level ${level} slot` : `${count} level ${level} slots`,
    )
    .join(' and ')

export function shortRest(state: PlayState, rules: PlayRules): Change {
  const returns = shortRestReturns(state, rules)
  const spentUses = { ...state.spentUses }
  for (const { limited, back } of returns) spentUses[limited.key] = spentUses[limited.key]! - back
  const outlasted = state.concentration && rules.spells[state.concentration.spell]?.brief
  const ended = outlasted ? endConcentration(state, rules, true) : say(state)
  return say(
    { ...ended.state, spentUses, spentPact: 0 },
    'Short rest done.',
    ended.said,
    state.spentPact > 0 && 'Your Pact Magic slots are back.',
    ...returns.map(
      ({ limited, back }) => `${back} use${back === 1 ? '' : 's'} of ${limited.name} is back.`,
    ),
  )
}

/**
 * A long rest gives back hit points, slots, uses, pools and hit dice, takes one level of
 * exhaustion off, and ends temp HP and concentration. Conditions stay until they are over. Next
 * the player chooses prepared spells.
 */
export function longRest(state: PlayState, rules: PlayRules): Change {
  if (state.dead) return say(state)
  const {
    dying: _dying,
    concentration,
    concentrationChecks: _checks,
    lostConcentration,
    ...awake
  } = state
  // At 0 HP the spell has ended but stays noted, in case the drop is undone. The rest settles it.
  const kept = withoutHeldEffect(awake, concentration ?? lostConcentration)
  const exhaustion = Math.max(0, state.exhaustion - 1)
  // A kept companion rests with you and is whole again; a summoned one only gets its uses back.
  const { companion: _companion, ...unaccompanied } = kept
  return say(
    {
      ...(rules.companion?.spell ? kept : unaccompanied),
      hp: rules.maxHp,
      temp: 0,
      stable: false,
      spentSlots: {},
      spentPact: 0,
      spentUses: {},
      spentPools: {},
      spentHitDice: {},
      exhaustion,
      inspiration: state.inspiration || Boolean(rules.inspiredByRest),
      ...(state.companion && rules.companion?.spell
        ? { companion: { ...state.companion, spent: {} } }
        : {}),
    },
    'Long rest done. Everything is back.',
    rules.inspiredByRest && !state.inspiration && 'You have Heroic Inspiration.',
    state.exhaustion > 0 &&
      (exhaustion ? `Exhaustion is down to ${exhaustion}.` : 'Your exhaustion is gone.'),
  )
}
