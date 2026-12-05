import { v, type Infer } from 'convex/values'

/**
 * The live state of one PC's sheet: what changes at the table. What the character *is* (max HP,
 * slots per level, abilities, spells known) stays in `src/data/pcs`; this holds only what is spent,
 * taken, held or on them right now. Counters store what is spent, so a full rest is an empty record
 * and the limits stay in git.
 */

/** A library spell, e.g. `refs.spells.fireball`. */
export const spellRef = v.object({ ref: v.literal('spell'), key: v.string() })

/** A prepped item: a campaign item or a library magic item or piece of equipment. */
export const itemRef = v.object({
  ref: v.union(v.literal('item'), v.literal('magicItem'), v.literal('equipment')),
  key: v.string(),
})

/** What explains an effect: a condition or other rule, a spell, or a campaign effect record. */
export const effectAbout = v.object({
  ref: v.union(v.literal('rule'), v.literal('spell'), v.literal('effect')),
  key: v.string(),
})

export const effectSource = v.union(v.literal('dm'), v.literal('player'))

/** Something on the character right now: a condition, a spell's blessing, a curse. */
export const effect = v.object({
  id: v.string(),
  name: v.string(),
  about: v.optional(effectAbout),
  /** What it does, when no rule, spell or effect record explains it. */
  text: v.optional(v.string()),
  /** How long it lasts, in the table's words: "1 minute", "until a long rest". */
  duration: v.string(),
  source: effectSource,
  /** DM only: the player's sheet does not show it. */
  hiddenFromPlayer: v.boolean(),
})

export const concentration = v.object({
  spell: spellRef,
  /** When it started, in milliseconds since the epoch. */
  started: v.number(),
})

export const inventoryEntry = v.object({
  item: itemRef,
  count: v.number(),
  attuned: v.boolean(),
})

export const coin = v.union(v.literal('cp'), v.literal('sp'), v.literal('gp'), v.literal('pp'))
export const coins = v.object({ cp: v.number(), sp: v.number(), gp: v.number(), pp: v.number() })

export const deathSaves = v.object({ successes: v.number(), failures: v.number() })

/** A counter: a count spent, keyed by slot level, ability id or die size. */
const spent = v.record(v.string(), v.number())

/** Every field of a sheet a change can set; `pc` and `updatedAt` are the store's own. */
export const sheetFields = {
  hp: v.number(),
  tempHp: v.number(),
  deathSaves,
  /** Spent spell slots, by slot level (`'1'` to `'9'`). */
  spentSlots: spent,
  /** Spent pact magic slots. */
  spentPactSlots: v.number(),
  /** Spent uses, by the ability id of the limited thing. */
  spentUses: spent,
  /** Spent points, by the ability id of the pool. */
  spentPools: spent,
  /** Spent Hit Dice, by die size (`'8'` for d8). */
  spentHitDice: spent,
  effects: v.array(effect),
  concentration: v.optional(concentration),
  prepared: v.array(spellRef),
  inventory: v.array(inventoryEntry),
  coins,
  exhaustion: v.number(),
  heroicInspiration: v.boolean(),
}

export const sheet = v.object({
  /** The PC's campaign key, e.g. `jim` for `refs.pcs.jim`. */
  pc: v.string(),
  ...sheetFields,
  updatedAt: v.number(),
})

export type Sheet = Infer<typeof sheet>
export type SheetFields = Omit<Sheet, 'pc' | 'updatedAt'>
export type Effect = Infer<typeof effect>
export type InventoryEntry = Infer<typeof inventoryEntry>
export type ItemRef = Infer<typeof itemRef>

/** Plain numbers a change can step up or down. */
export const steppedField = v.union(
  v.literal('hp'),
  v.literal('tempHp'),
  v.literal('spentPactSlots'),
  v.literal('exhaustion'),
)
export type SteppedField = Infer<typeof steppedField>

/** Spent counters kept by key. */
export const spentCounter = v.union(
  v.literal('spentSlots'),
  v.literal('spentUses'),
  v.literal('spentPools'),
  v.literal('spentHitDice'),
)

export const MAX_EXHAUSTION = 6
export const MAX_DEATH_SAVES = 3
/** A creature can be attuned to this many magic items at once. */
export const ATTUNEMENT_LIMIT = 3

/** A rested character: nothing spent, nothing on them, nothing held. */
export function freshSheet(hp: number): SheetFields {
  return {
    hp: wholeAtLeastZero(hp, 'hp'),
    tempHp: 0,
    deathSaves: { successes: 0, failures: 0 },
    spentSlots: {},
    spentPactSlots: 0,
    spentUses: {},
    spentPools: {},
    spentHitDice: {},
    effects: [],
    prepared: [],
    inventory: [],
    coins: { cp: 0, sp: 0, gp: 0, pp: 0 },
    exhaustion: 0,
    heroicInspiration: false,
  }
}

function wholeAtLeastZero(value: number, name: string): number {
  if (!Number.isInteger(value) || value < 0) {
    throw new Error(`${name} must be a whole number of 0 or more, not ${value}`)
  }
  return value
}

function wholeInRange(value: number, max: number, name: string): number {
  wholeAtLeastZero(value, name)
  if (value > max) throw new Error(`${name} must be at most ${max}, not ${value}`)
  return value
}

function wholeCounts(record: Record<string, number>, name: string) {
  for (const [key, count] of Object.entries(record)) wholeAtLeastZero(count, `${name}.${key}`)
}

/**
 * Checks what the validators cannot: whole numbers, ranges, unique effect ids and inventory items,
 * and the attunement limit. Throws on the first problem.
 */
export function checkFields(fields: Partial<SheetFields>): void {
  if (fields.hp !== undefined) wholeAtLeastZero(fields.hp, 'hp')
  if (fields.tempHp !== undefined) wholeAtLeastZero(fields.tempHp, 'tempHp')
  if (fields.spentPactSlots !== undefined) wholeAtLeastZero(fields.spentPactSlots, 'spentPactSlots')
  if (fields.exhaustion !== undefined) wholeInRange(fields.exhaustion, MAX_EXHAUSTION, 'exhaustion')
  if (fields.deathSaves) {
    wholeInRange(fields.deathSaves.successes, MAX_DEATH_SAVES, 'deathSaves.successes')
    wholeInRange(fields.deathSaves.failures, MAX_DEATH_SAVES, 'deathSaves.failures')
  }
  if (fields.spentSlots) wholeCounts(fields.spentSlots, 'spentSlots')
  if (fields.spentUses) wholeCounts(fields.spentUses, 'spentUses')
  if (fields.spentPools) wholeCounts(fields.spentPools, 'spentPools')
  if (fields.spentHitDice) wholeCounts(fields.spentHitDice, 'spentHitDice')
  if (fields.coins) wholeCounts(fields.coins, 'coins')
  if (fields.effects) {
    const ids = new Set(fields.effects.map(({ id }) => id))
    if (ids.size !== fields.effects.length) throw new Error('Effect ids must be unique')
  }
  if (fields.inventory) {
    const items = new Set(fields.inventory.map(({ item }) => itemId(item)))
    if (items.size !== fields.inventory.length) throw new Error('Each item may appear only once')
    for (const entry of fields.inventory) {
      if (wholeAtLeastZero(entry.count, `inventory ${itemId(entry.item)}`) === 0) {
        throw new Error(`An inventory entry needs a count of 1 or more: ${itemId(entry.item)}`)
      }
    }
    const attunedCount = fields.inventory.filter((entry) => entry.attuned).length
    if (attunedCount > ATTUNEMENT_LIMIT) {
      throw new Error(`At most ${ATTUNEMENT_LIMIT} items can be attuned, not ${attunedCount}`)
    }
  }
}

export function itemId(item: ItemRef): string {
  return `${item.ref}:${item.key}`
}

/** Steps a plain number, staying at 0 or more and at most `max` when one is given. */
export function step(current: number, by: number, field: SteppedField, max?: number): number {
  wholeStep(by)
  const ceiling = field === 'exhaustion' ? MAX_EXHAUSTION : max
  const next = Math.max(0, current + by)
  return ceiling === undefined ? next : Math.min(ceiling, next)
}

/** Steps one spent counter; a counter back at 0 leaves the record. */
export function stepSpent(
  record: Record<string, number>,
  key: string,
  by: number,
  max?: number,
): Record<string, number> {
  wholeStep(by)
  const raw = Math.max(0, (record[key] ?? 0) + by)
  const next = max === undefined ? raw : Math.min(max, raw)
  const { [key]: _previous, ...rest } = record
  return next === 0 ? rest : { ...rest, [key]: next }
}

/** Adds items to the inventory, or takes them away; an entry at 0 leaves it. */
export function stepItem(inventory: InventoryEntry[], item: ItemRef, by: number): InventoryEntry[] {
  wholeStep(by)
  const id = itemId(item)
  const index = inventory.findIndex((entry) => itemId(entry.item) === id)
  if (index === -1) {
    return by > 0 ? [...inventory, { item, count: by, attuned: false }] : inventory
  }
  const count = Math.max(0, inventory[index].count + by)
  return count === 0
    ? inventory.toSpliced(index, 1)
    : inventory.with(index, { ...inventory[index], count })
}

/** Attunes to an item the PC holds, or ends the attunement; at most three at once. */
export function attune(
  inventory: InventoryEntry[],
  item: ItemRef,
  attuned: boolean,
): InventoryEntry[] {
  const id = itemId(item)
  const index = inventory.findIndex((entry) => itemId(entry.item) === id)
  if (index === -1) throw new Error(`The PC does not hold ${id}`)
  const next = inventory.with(index, { ...inventory[index], attuned })
  checkFields({ inventory: next })
  return next
}

function wholeStep(by: number) {
  if (!Number.isInteger(by)) throw new Error(`A step must be a whole number, not ${by}`)
}
