import { concentrationDc } from './encounter-combat'

/**
 * The rules of the player sheet prototype at `/play`: what a player's taps do to their character.
 * Everything here is a pure change to the state one device keeps; the dice are rolled at the
 * table and only their results are told to the sheet.
 */

/** In nav order. `checks` only shows under the design option that gives skill checks a tab. */
export const PLAY_TABS = ['fight', 'checks', 'spells', 'bag', 'rest'] as const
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

/** Something on the character right now: a condition, a spell's blessing, a lasting ability. */
export type PlayEffect = {
  id: number
  name: string
  duration: string
  /** Who put it there. Effects from the DM arrive by themselves once the sheet is synced. */
  by: 'dm' | 'you'
  /** Where its explanation comes from. */
  about?: { kind: 'condition' | 'spell' | 'ability'; key: string }
}

export type BagEntry = { item: string; count: number; attuned?: true }

type Concentration = { spell: string; level: number }

export type PlayState = {
  tab: PlayTab
  hp: number
  temp: number
  /** Death saves so far, while at 0 HP and not stable. */
  dying?: { successes: number; failures: number }
  stable: boolean
  dead: boolean
  /** Spent spell slots, by slot level. */
  spentSlots: Record<number, number>
  /** Spent uses, by the key of the limited thing. */
  spentUses: Record<string, number>
  /** Spent points, by the key of the pool. */
  spentPools: Record<string, number>
  spentHitDice: number
  concentration?: Concentration
  /** Damage taken while concentrating that still needs its saving throw. */
  concentrationCheck?: { damage: number; dc: number }
  /** What dropping to 0 HP ended, so staying up at 1 HP after all can give it back. */
  lostConcentration?: Concentration
  effects: PlayEffect[]
  nextEffectId: number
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
  /** The key of the limited free cast this spell has, if any. */
  freeCast?: string
}

/** What the rules need to know about the character: the limits the state counts against. */
export type PlayRules = {
  maxHp: number
  /** Spell slots by level, level 1 first. */
  slots: readonly number[]
  limited: Readonly<Record<string, Limited>>
  pools: Readonly<Record<string, { key: string; name: string; max: number }>>
  hitDice: { count: number; die: number }
  preparedLimit: number
  spells: Readonly<Record<string, RulesSpell>>
}

/** What a rested character starts with, before any sample bag or effects are added. */
export function freshState(rules: PlayRules): PlayState {
  return {
    tab: 'fight',
    hp: rules.maxHp,
    temp: 0,
    stable: false,
    dead: false,
    spentSlots: {},
    spentUses: {},
    spentPools: {},
    spentHitDice: 0,
    effects: [],
    nextEffectId: 1,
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
export const usesLeft = (state: PlayState, rules: PlayRules, key: string) =>
  (rules.limited[key]?.max ?? 0) - (state.spentUses[key] ?? 0)
export const poolLeft = (state: PlayState, rules: PlayRules, key: string) =>
  (rules.pools[key]?.max ?? 0) - (state.spentPools[key] ?? 0)
export const hitDiceLeft = (state: PlayState, rules: PlayRules) =>
  rules.hitDice.count - state.spentHitDice
export const attunedCount = (state: PlayState) => state.bag.filter((entry) => entry.attuned).length

const spellName = (rules: PlayRules, key: string) => rules.spells[key]?.name ?? key

// --- Hit points ---------------------------------------------------------------------------------

/** What the HP pad's Damage button would leave: temp HP soak the hit first. */
export function hpAfterDamage(state: PlayState, amount: number) {
  return Math.max(0, state.hp - Math.max(0, amount - state.temp))
}

/**
 * Damage eats temp HP first. Dropping to 0 HP starts death saves and ends concentration; damage
 * at 0 HP is a failed death save (stable or not), and damage while concentrating asks for a
 * Constitution save.
 */
export function takeDamage(state: PlayState, rules: PlayRules, amount: number): Change {
  if (state.dead || amount <= 0) return say(state)
  const soaked = Math.min(state.temp, amount)
  const rest = amount - soaked
  const hurt = { ...state, temp: state.temp - soaked }
  const took = `You took ${amount} damage.`
  if (state.hp === 0) {
    if (rest === 0) return say(hurt, took, 'Your temp HP took it.')
    const failures = state.stable ? 1 : Math.min(3, (state.dying?.failures ?? 0) + 1)
    const successes = state.stable ? 0 : (state.dying?.successes ?? 0)
    return say(
      { ...hurt, stable: false, dying: { successes, failures }, dead: failures >= 3 },
      took,
      'Damage at 0 HP is a failed death save.',
    )
  }
  const hp = Math.max(0, state.hp - rest)
  if (hp === 0) {
    const { concentration, concentrationCheck: _check, ...down } = hurt
    return say(
      {
        ...down,
        hp,
        stable: false,
        dying: { successes: 0, failures: 0 },
        lostConcentration: concentration,
      },
      took,
      'You’re at 0 HP.',
      concentration && `Your concentration on ${spellName(rules, concentration.spell)} ended.`,
    )
  }
  return say(
    {
      ...hurt,
      hp,
      ...(state.concentration
        ? { concentrationCheck: { damage: amount, dc: concentrationDc(amount) } }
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
  const { dying: _dying, lostConcentration: _lost, ...up } = state
  return { ...up, hp, stable: false }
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

/** The d20 a dying character rolls at the start of each turn, as the player read it. */
export function deathSave(state: PlayState, roll: DeathRoll): Change {
  if (!state.dying || state.dead) return say(state)
  if (roll === 'twenty') {
    const { dying: _dying, lostConcentration: _lost, ...up } = state
    return say({ ...up, hp: 1 }, 'A 20!', 'You’re up with 1 HP.')
  }
  const successes = state.dying.successes + (roll === 'success' ? 1 : 0)
  const failures = Math.min(
    3,
    state.dying.failures + (roll === 'failure' ? 1 : roll === 'one' ? 2 : 0),
  )
  const said =
    roll === 'success'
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

/** The player made the saving throw. */
export function keepConcentration(state: PlayState): PlayState {
  const { concentrationCheck: _check, ...rest } = state
  return rest
}

/** Concentration ends: by choice, or by a failed save. */
export function endConcentration(state: PlayState, rules: PlayRules, lost: boolean): Change {
  if (!state.concentration) return say(state)
  const { concentration, concentrationCheck: _check, ...rest } = state
  const name = spellName(rules, concentration.spell)
  return say(
    rest,
    lost ? `Your concentration on ${name} ended.` : `You stopped concentrating on ${name}.`,
  )
}

// --- Casting ------------------------------------------------------------------------------------

export type CastOption = { kind: 'free' | 'slot'; level: number; left: number; max: number }

/** The ways to pay for a spell right now: its free cast first, then each slot level that fits. */
export function castOptions(state: PlayState, rules: PlayRules, spellKey: string): CastOption[] {
  const spell = rules.spells[spellKey]
  if (!spell) return []
  const free: CastOption[] = spell.freeCast
    ? [
        {
          kind: 'free',
          level: spell.level,
          left: usesLeft(state, rules, spell.freeCast),
          max: rules.limited[spell.freeCast]?.max ?? 0,
        },
      ]
    : []
  const slots = rules.slots.flatMap((max, index): CastOption[] =>
    index + 1 >= spell.level
      ? [{ kind: 'slot', level: index + 1, left: slotsLeft(state, rules, index + 1), max }]
      : [],
  )
  return [...free, ...slots]
}

/** The cheapest way that still works: the free cast, else the lowest slot left. */
export function suggestedCast(options: readonly CastOption[]) {
  return options.find((option) => option.left > 0)
}

/** Cast a spell: spend the free cast or the slot, and start concentrating when the spell asks. */
export function cast(
  state: PlayState,
  rules: PlayRules,
  spellKey: string,
  kind: CastOption['kind'],
  level: number,
): Change {
  const spell = rules.spells[spellKey]
  const option = castOptions(state, rules, spellKey).find(
    (candidate) => candidate.kind === kind && candidate.level === level,
  )
  if (!spell || !option || option.left <= 0) return say(state)
  const paid: PlayState =
    kind === 'free'
      ? {
          ...state,
          spentUses: {
            ...state.spentUses,
            [spell.freeCast!]: (state.spentUses[spell.freeCast!] ?? 0) + 1,
          },
        }
      : {
          ...state,
          spentSlots: { ...state.spentSlots, [level]: (state.spentSlots[level] ?? 0) + 1 },
        }
  const said =
    kind === 'free'
      ? `You cast ${spell.name} for free.`
      : `You cast ${spell.name} with a level ${level} slot.`
  if (!spell.concentration) return say(paid, said)
  const before = state.concentration && spellName(rules, state.concentration.spell)
  const { concentrationCheck: _check, ...rest } = paid
  return say(
    { ...rest, concentration: { spell: spellKey, level } },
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

export function adjustUses(state: PlayState, rules: PlayRules, key: string, by: number): PlayState {
  const spent = clamp((state.spentUses[key] ?? 0) + by, rules.limited[key]?.max ?? 0)
  return { ...state, spentUses: { ...state.spentUses, [key]: spent } }
}

export function adjustHitDice(state: PlayState, rules: PlayRules, by: number): PlayState {
  return { ...state, spentHitDice: clamp(state.spentHitDice + by, rules.hitDice.count) }
}

// --- Abilities and pools ------------------------------------------------------------------------

/** Use a limited ability. One that lingers shows under "On you right now" for as long as it says. */
export function spendUse(
  state: PlayState,
  rules: PlayRules,
  key: string,
  lingers?: { duration: string; about: PlayEffect['about'] },
): Change {
  const limited = rules.limited[key]
  if (!limited || usesLeft(state, rules, key) <= 0) return say(state)
  const used = adjustUses(state, rules, key, 1)
  return say(
    lingers
      ? addEffect(used, {
          name: limited.name,
          duration: lingers.duration,
          by: 'you',
          about: lingers.about,
        })
      : used,
    `You used ${limited.name}.`,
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

export const isPoisoned = (effect: PlayEffect) =>
  effect.about?.kind === 'condition' && effect.about.key === 'poisoned'

// --- Effects ------------------------------------------------------------------------------------

export function addEffect(state: PlayState, effect: Omit<PlayEffect, 'id'>): PlayState {
  return {
    ...state,
    effects: [...state.effects, { ...effect, id: state.nextEffectId }],
    nextEffectId: state.nextEffectId + 1,
  }
}

/** The player marks a condition on themselves; it stays until they say it ended. */
export function addCondition(state: PlayState, key: string, name: string): Change {
  return say(
    addEffect(state, {
      name,
      duration: 'until you remove it',
      by: 'you',
      about: { kind: 'condition', key },
    }),
    `You’re ${name}.`,
  )
}

export function endEffect(state: PlayState, id: number): Change {
  const effect = state.effects.find((candidate) => candidate.id === id)
  if (!effect) return say(state)
  return say(
    { ...state, effects: state.effects.filter((candidate) => candidate !== effect) },
    `${effect.name} ended.`,
  )
}

/** The DM takes off everything they put on you. In the prototype a button stands in for them. */
export function endDmEffects(state: PlayState): Change {
  const ended = state.effects.filter((effect) => effect.by === 'dm')
  if (!ended.length) return say(state)
  return say(
    { ...state, effects: state.effects.filter((effect) => effect.by !== 'dm') },
    `Your DM ended ${ended.map((effect) => effect.name).join(' and ')}.`,
  )
}

// --- Prepared spells ----------------------------------------------------------------------------

/** Tick or untick a prepared spell. Ticking past the limit does nothing: untick one first. */
export function togglePrepared(state: PlayState, rules: PlayRules, spellKey: string): PlayState {
  if (state.prepared.includes(spellKey))
    return { ...state, prepared: state.prepared.filter((key) => key !== spellKey) }
  if (state.prepared.length >= rules.preparedLimit) return state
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

/** One more of an item from the catalogue; a new item goes on top of the bag. */
export function addItem(state: PlayState, item: string, name: string): Change {
  const has = state.bag.some((entry) => entry.item === item)
  return say(
    {
      ...state,
      bag: has
        ? state.bag.map((entry) =>
            entry.item === item ? { ...entry, count: entry.count + 1 } : entry,
          )
        : [{ item, count: 1 }, ...state.bag],
    },
    `Added ${name}.`,
  )
}

export function removeItem(state: PlayState, item: string, name: string): Change {
  return say(
    { ...state, bag: state.bag.filter((entry) => entry.item !== item) },
    `${name} is out of your bag.`,
  )
}

/** One more or one less of an item, never below one: taking the last one out is `removeItem`. */
export function adjustItem(state: PlayState, item: string, by: number): PlayState {
  return {
    ...state,
    bag: state.bag.map((entry) =>
      entry.item === item ? { ...entry, count: Math.max(1, entry.count + by) } : entry,
    ),
  }
}

/** Start or end attunement. A fourth attunement does nothing: end one first. */
export function toggleAttunement(state: PlayState, item: string, name: string): Change {
  const entry = state.bag.find((candidate) => candidate.item === item)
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

/** Spend one hit die on a short rest: the player rolls it and types the total. */
export function spendHitDie(state: PlayState, rules: PlayRules, rolled: number): Change {
  if (state.dead || rolled <= 0 || hitDiceLeft(state, rules) <= 0) return say(state)
  const rested = healed({ ...state, spentHitDice: state.spentHitDice + 1 }, rules, rolled)
  return say(rested, `You spent a hit die and healed ${rested.hp - state.hp}.`)
}

/** What a short rest would give back, for the summary before finishing it. */
export function shortRestReturns(state: PlayState, rules: PlayRules) {
  return Object.values(rules.limited).flatMap((limited) => {
    const spent = state.spentUses[limited.key] ?? 0
    if (limited.shortRest === 'none' || spent === 0) return []
    return [{ limited, back: limited.shortRest === 'all' ? spent : 1 }]
  })
}

export function shortRest(state: PlayState, rules: PlayRules): Change {
  const returns = shortRestReturns(state, rules)
  const spentUses = { ...state.spentUses }
  for (const { limited, back } of returns) spentUses[limited.key] = spentUses[limited.key]! - back
  return say(
    { ...state, spentUses },
    'Short rest done.',
    ...returns.map(
      ({ limited, back }) => `${back} use${back === 1 ? '' : 's'} of ${limited.name} is back.`,
    ),
  )
}

/**
 * A long rest gives back hit points, slots, uses, pools and hit dice, and ends temp HP and
 * concentration. Conditions stay until they are over. Next the player chooses prepared spells.
 */
export function longRest(state: PlayState, rules: PlayRules): Change {
  if (state.dead) return say(state)
  const {
    dying: _dying,
    concentration: _concentration,
    concentrationCheck: _check,
    lostConcentration: _lost,
    ...kept
  } = state
  return say(
    {
      ...kept,
      tab: 'spells',
      hp: rules.maxHp,
      temp: 0,
      stable: false,
      spentSlots: {},
      spentUses: {},
      spentPools: {},
      spentHitDice: 0,
    },
    'Long rest done. Everything is back.',
  )
}
