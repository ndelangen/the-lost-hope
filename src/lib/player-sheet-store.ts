import {
  atMaxHp,
  changeBetween,
  freshSheet,
  itemId,
  type Effect,
  type HeldSpell,
  type InventoryEntry,
  type ItemRef,
  type SheetChange,
  type SheetFields,
} from '../../convex/model'
import type { EffectAbout, PlayEffect, PlayState } from './player-sheet'

/**
 * The player sheet and the live store, one turned into the other. The store holds a PC's live
 * state in its own words (refs, spent counters, who put an effect there); the sheet's rules work
 * on `PlayState`. A player's action is the change between the state before and after it.
 */

const ITEM_KINDS: readonly ItemRef['ref'][] = ['item', 'magicItem', 'equipment']

/** The store's item behind a bag entry's id (`equipment:shield`). */
export function itemRefOf(id: string): ItemRef {
  const at = id.indexOf(':')
  const ref = ITEM_KINDS.find((kind) => kind === id.slice(0, at))
  if (!ref) throw new Error(`Not an item id: ${id}`)
  return { ref, key: id.slice(at + 1) }
}

const ABOUT_KINDS = {
  rule: 'condition',
  spell: 'spell',
  ability: 'ability',
  effect: 'effect',
} as const
const ABOUT_REFS = {
  condition: 'rule',
  spell: 'spell',
  ability: 'ability',
  effect: 'effect',
} as const

/** What an effect's reference says about it: its name and rules, read from the data. */
export type EffectFacts = Omit<PlayEffect, 'id' | 'by' | 'about'>

/** Reads what an effect is from the record its reference names. */
export type ExplainEffect = (about: EffectAbout) => EffectFacts

export function playEffectOf(effect: Effect, explain: ExplainEffect): PlayEffect {
  const about = { kind: ABOUT_KINDS[effect.about.ref], key: effect.about.key }
  return {
    id: effect.id,
    by: effect.source === 'dm' ? 'dm' : 'you',
    about,
    ...explain(about),
  }
}

/** An effect as the store keeps it: which one, and who put it there; never what it says. */
function storedEffectOf(effect: PlayEffect): Effect {
  return {
    id: effect.id,
    about: { ref: ABOUT_REFS[effect.about.kind], key: effect.about.key },
    source: effect.by === 'dm' ? 'dm' : 'player',
    hiddenFromPlayer: false,
  }
}

const numberKeys = (record: Readonly<Record<string, number>>): Record<number, number> =>
  Object.fromEntries(Object.entries(record).map(([key, count]) => [Number(key), count]))

/** Counters as the store keeps them: by string key, and without the ones at 0. */
const spentOf = (record: Readonly<Record<string | number, number>>): Record<string, number> =>
  Object.fromEntries(Object.entries(record).filter(([, count]) => count > 0))

/**
 * The maximum behind a sheet from before the store kept it, for the PCs who have levelled up
 * since. Once every sheet has a `maxHp` this can go.
 */
export const UNRECORDED_MAX_HP: Readonly<Record<string, number>> = {
  auren: 51,
  cassian_veyl: 43,
  swift_starblade: 28,
}

/** A stored sheet with its hit points counted at the build's maximum. */
export const countedAt = (pc: string, fields: SheetFields, maxHp: number): SheetFields =>
  atMaxHp(fields, maxHp, UNRECORDED_MAX_HP[pc])

/**
 * What the player sees of a stored sheet. Effects the DM hides from the player are left out, and
 * each other one reads its name and rules from the record it names. Hit points never show above
 * the build's maximum. The newest item is on top of the bag.
 */
export function playStateOf(fields: SheetFields, maxHp: number, explain: ExplainEffect): PlayState {
  const hp = Math.min(fields.hp, maxHp)
  const stable = fields.down === 'stable'
  const held = fields.concentration
  const lost = fields.lostConcentration
  return {
    hp,
    temp: fields.tempHp,
    ...(hp === 0 && !stable ? { dying: fields.deathSaves } : {}),
    stable,
    dead: fields.down === 'dead',
    spentSlots: numberKeys(fields.spentSlots),
    spentPact: fields.spentPactSlots,
    spentUses: fields.spentUses,
    spentPools: fields.spentPools,
    spentHitDice: numberKeys(fields.spentHitDice),
    inspiration: fields.heroicInspiration,
    exhaustion: fields.exhaustion,
    dmTokens: fields.dmTokens ?? 0,
    curseTokens: fields.curseTokens ?? 0,
    ...(fields.companion ? { companion: fields.companion } : {}),
    ...(held ? { concentration: playHeld(held) } : {}),
    ...owedChecks(fields.concentrationCheck),
    ...(lost ? { lostConcentration: playHeld(lost) } : {}),
    effects: fields.effects
      .filter((effect) => !effect.hiddenFromPlayer)
      .map((effect) => playEffectOf(effect, explain)),
    prepared: fields.prepared.map((spell) => spell.key),
    bag: fields.inventory
      .map((entry) => ({
        id: entry.id,
        item: itemId(entry.item),
        in: entry.in,
        count: entry.count,
        ...(entry.attuned ? { attuned: true as const } : {}),
      }))
      .toReversed(),
    coins: fields.coins,
  }
}

const spellRef = (key: string) => ({ ref: 'spell' as const, key })

/** A held spell as the sheet has it, and back in the store's words. */
const playHeld = ({ spell, level, effect }: HeldSpell) => ({
  spell: spell.key,
  level,
  ...(effect ? { effect } : {}),
})
const storedHeld = ({ spell, ...held }: ReturnType<typeof playHeld>) => ({
  ...held,
  spell: spellRef(spell),
})

/** The saves still owed as one list: the store keeps the oldest, with the later ones on it. */
function owedChecks(check: SheetFields['concentrationCheck']) {
  if (!check) return {}
  const { later = [], ...first } = check
  return { concentrationChecks: [first, ...later] }
}

function storedChecks(checks: PlayState['concentrationChecks']) {
  const [first, ...later] = checks ?? []
  if (!first) return {}
  return { concentrationCheck: { ...first, ...(later.length ? { later } : {}) } }
}

/** A sheet state in the store's words. A concentration's start is the store's to stamp. */
export function fieldsOf(state: PlayState): SheetFields {
  const held = state.concentration
  const lost = state.lostConcentration
  return {
    hp: state.hp,
    tempHp: state.temp,
    deathSaves: state.dying ?? { successes: 0, failures: 0 },
    ...(state.dead ? { down: 'dead' as const } : state.stable ? { down: 'stable' as const } : {}),
    spentSlots: spentOf(state.spentSlots),
    spentPactSlots: state.spentPact,
    spentUses: spentOf(state.spentUses),
    spentPools: spentOf(state.spentPools),
    spentHitDice: spentOf(state.spentHitDice),
    effects: state.effects.map(storedEffectOf),
    ...(held ? { concentration: { ...storedHeld(held), started: 0 } } : {}),
    ...storedChecks(state.concentrationChecks),
    ...(lost ? { lostConcentration: storedHeld(lost) } : {}),
    ...(state.companion
      ? { companion: { ...state.companion, spent: spentOf(state.companion.spent) } }
      : {}),
    prepared: state.prepared.map(spellRef),
    inventory: state.bag
      .map((entry) => ({
        id: entry.id,
        item: itemRefOf(entry.item),
        in: entry.in,
        count: entry.count,
        attuned: entry.attuned === true,
      }))
      .toReversed(),
    coins: state.coins,
    exhaustion: state.exhaustion,
    heroicInspiration: state.inspiration,
    dmTokens: state.dmTokens,
    curseTokens: state.curseTokens,
  }
}

/** A bag on its own, a ship's hold say, as a sheet state: the sheet's item rules work on it. */
export const bagState = (
  inventory: readonly InventoryEntry[],
  coins: SheetFields['coins'] = freshSheet(0).coins,
): PlayState =>
  playStateOf({ ...freshSheet(0), inventory: [...inventory], coins: { ...coins } }, 0, () => {
    throw new Error('A bag has no effects')
  })

/** One action as the store applies it, or nothing when the state didn't change. */
export function changeOf(before: PlayState, after: PlayState): SheetChange | undefined {
  return changeBetween(fieldsOf(before), fieldsOf(after))
}
