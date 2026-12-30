import { v, type Infer, type Validator } from 'convex/values'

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

/**
 * What an effect on a sheet is: a condition or other rule, a spell, a campaign effect record, or
 * one of the PC's own abilities by its key on their stat block. Every effect is prepped in the
 * campaign data or the library; the store keeps only which one, never its name or rules.
 */
export const effectAbout = v.object({
  ref: v.union(v.literal('rule'), v.literal('spell'), v.literal('effect'), v.literal('ability')),
  key: v.string(),
})

export const effectSource = v.union(v.literal('dm'), v.literal('player'))

/** Something on the character right now, by reference: a condition, a spell's blessing, a curse. */
export const effect = v.object({
  id: v.string(),
  about: effectAbout,
  source: effectSource,
  /** DM only: the player's sheet does not show it. */
  hiddenFromPlayer: v.boolean(),
})

/**
 * The spell a character holds, the slot level it was cast with, and the id of the effect it keeps
 * on the character themselves. A friend's casting of the same spell on them is another effect.
 */
export const heldSpell = v.object({
  spell: spellRef,
  level: v.number(),
  effect: v.optional(v.string()),
})

export const concentration = v.object({
  ...heldSpell.fields,
  /** When it started, in milliseconds since the epoch. */
  started: v.number(),
})

const damageCheck = v.object({ damage: v.number(), dc: v.number() })

/**
 * Damage taken while concentrating that still needs its saving throw: the oldest hit, and the
 * later ones that each need their own.
 */
export const concentrationCheck = damageCheck.extend({ later: v.optional(v.array(damageCheck)) })

/** Where a character at 0 HP ended up once the death saves were over. */
export const down = v.union(v.literal('stable'), v.literal('dead'))

/**
 * The creature at the character's side: the slot it was summoned with (0 for one that is kept,
 * not summoned), the damage it took and its own spent uses by ability key.
 */
export const companion = v.object({
  level: v.number(),
  damage: v.number(),
  spent: v.record(v.string(), v.number()),
})

/**
 * The top of a bag: on the character, or loose in a ship's hold. Every other container is an item.
 */
export const ON_YOU = 'on-you'

/**
 * Some of one item, in a container: on the character, or in an item they have that holds things
 * (a Backpack, a Bag of Holding). A container is an entry of its own, one item, with its own id.
 */
export const inventoryEntry = v.object({
  id: v.string(),
  item: itemRef,
  /** `on-you`, or the id of the entry it is in. */
  in: v.string(),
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
  /**
   * The hit point maximum `hp` was last counted at. The build owns the maximum; this only tells
   * how much damage `hp` stands for once the build's maximum changes.
   */
  maxHp: v.optional(v.number()),
  tempHp: v.number(),
  deathSaves,
  /** Set once the death saves are over; a character at 0 HP without it is still rolling them. */
  down: v.optional(down),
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
  concentrationCheck: v.optional(concentrationCheck),
  /** What dropping to 0 HP ended, so a feature that keeps the character at 1 HP can give it back. */
  lostConcentration: v.optional(heldSpell),
  companion: v.optional(companion),
  prepared: v.array(spellRef),
  inventory: v.array(inventoryEntry),
  coins,
  exhaustion: v.number(),
  heroicInspiration: v.boolean(),
  /**
   * DM tokens: rewards the DM hands out, spent for advantage or on a magic item. They belong to
   * the character and are never handed on. A sheet without the field has none.
   */
  dmTokens: v.optional(v.number()),
  /** Curse tokens: the DM's to cash in when something goes wrong. A sheet without the field has none. */
  curseTokens: v.optional(v.number()),
}

export const sheet = v.object({
  /** The PC's campaign key, e.g. `jim` for `refs.pcs.jim`. */
  pc: v.string(),
  ...sheetFields,
  updatedAt: v.number(),
})

export type Sheet = Infer<typeof sheet>
export type SheetFields = Omit<Sheet, 'pc' | 'updatedAt'>

/** What is in a ship's hold: items only, so a purse stays with a character. */
export const hold = v.object({
  /** The vehicle's campaign key, e.g. `little_purple` for `refs.vehicles.little_purple`. */
  vehicle: v.string(),
  inventory: v.array(inventoryEntry),
  updatedAt: v.number(),
})

/** Where a change to a bag was made: the PC's own sheet at /play, or the DM's pages. */
export const bagLogSource = v.union(v.literal('player'), v.literal('dm'))

/** What came into or left a bag, as steps: 2 more rations, 10 gp less. */
export const bagChange = v.object({
  items: v.array(v.object({ item: itemRef, by: v.number() })),
  coins: v.object({
    cp: v.optional(v.number()),
    sp: v.optional(v.number()),
    gp: v.optional(v.number()),
    pp: v.optional(v.number()),
  }),
})

const bagLogFields = {
  /** In milliseconds since the epoch. */
  at: v.number(),
  source: bagLogSource,
  /** Whose code made the change; entries from before everyone had their own have none. */
  person: v.optional(v.string()),
  /** The PC on the other side, when one handed it to or got it from them. */
  other: v.optional(v.string()),
  /** The ship on the other side, when it went into or came out of her hold. */
  otherVehicle: v.optional(v.string()),
  /** The id of the earlier entry this one takes back, when the DM took a change back. */
  undoes: v.optional(v.string()),
  ...bagChange.fields,
}

/**
 * One change to what a PC holds or what is in a ship's hold. The bag at an earlier moment is the
 * live one with every later entry taken back, so no copies of whole bags are kept.
 */
export const bagLogEntry = v.union(
  v.object({ pc: v.string(), ...bagLogFields }),
  v.object({ vehicle: v.string(), ...bagLogFields }),
)
export type BagLogEntry = Infer<typeof bagLogEntry>
export type BagLogSource = Infer<typeof bagLogSource>
export type BagChange = Infer<typeof bagChange>
export type Effect = Infer<typeof effect>
export type InventoryEntry = Infer<typeof inventoryEntry>
export type ItemRef = Infer<typeof itemRef>
export type HeldSpell = Infer<typeof heldSpell>

/** Plain numbers a change can step up or down. */
export const steppedField = v.union(
  v.literal('hp'),
  v.literal('tempHp'),
  v.literal('spentPactSlots'),
  v.literal('exhaustion'),
  v.literal('dmTokens'),
  v.literal('curseTokens'),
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
    maxHp: hp,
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

/**
 * A sheet counted at the build's maximum: the damage taken stays the same, so a level up raises
 * the hit points with the maximum, and they never stand above it. Someone at 0 stays at 0, and
 * nobody drops to 0 by it. `unrecorded` is the maximum behind a sheet that names none.
 */
export function atMaxHp(fields: SheetFields, maxHp: number, unrecorded = maxHp): SheetFields {
  const damage = Math.max(0, (fields.maxHp ?? unrecorded) - fields.hp)
  return { ...fields, maxHp, hp: fields.hp === 0 ? 0 : Math.max(1, maxHp - damage) }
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
  if (fields.maxHp !== undefined) wholeAtLeastZero(fields.maxHp, 'maxHp')
  if (fields.tempHp !== undefined) wholeAtLeastZero(fields.tempHp, 'tempHp')
  if (fields.spentPactSlots !== undefined) wholeAtLeastZero(fields.spentPactSlots, 'spentPactSlots')
  if (fields.exhaustion !== undefined) wholeInRange(fields.exhaustion, MAX_EXHAUSTION, 'exhaustion')
  if (fields.dmTokens !== undefined) wholeAtLeastZero(fields.dmTokens, 'dmTokens')
  if (fields.curseTokens !== undefined) wholeAtLeastZero(fields.curseTokens, 'curseTokens')
  if (fields.deathSaves) {
    wholeInRange(fields.deathSaves.successes, MAX_DEATH_SAVES, 'deathSaves.successes')
    wholeInRange(fields.deathSaves.failures, MAX_DEATH_SAVES, 'deathSaves.failures')
  }
  if (fields.spentSlots) wholeCounts(fields.spentSlots, 'spentSlots')
  if (fields.spentUses) wholeCounts(fields.spentUses, 'spentUses')
  if (fields.spentPools) wholeCounts(fields.spentPools, 'spentPools')
  if (fields.spentHitDice) wholeCounts(fields.spentHitDice, 'spentHitDice')
  if (fields.companion) {
    wholeAtLeastZero(fields.companion.level, 'companion.level')
    wholeAtLeastZero(fields.companion.damage, 'companion.damage')
    wholeCounts(fields.companion.spent, 'companion.spent')
  }
  if (fields.concentrationCheck) {
    for (const check of [fields.concentrationCheck, ...(fields.concentrationCheck.later ?? [])]) {
      wholeAtLeastZero(check.damage, 'concentrationCheck.damage')
      wholeAtLeastZero(check.dc, 'concentrationCheck.dc')
    }
  }
  if (fields.coins) wholeCounts(fields.coins, 'coins')
  if (fields.effects) {
    const ids = new Set(fields.effects.map(({ id }) => id))
    if (ids.size !== fields.effects.length) throw new Error('Effect ids must be unique')
  }
  if (fields.inventory) {
    const byId = new Map(fields.inventory.map((entry) => [entry.id, entry]))
    if (byId.size !== fields.inventory.length) throw new Error('Inventory ids must be unique')
    for (const entry of fields.inventory) {
      if (wholeAtLeastZero(entry.count, `inventory ${entry.id}`) === 0) {
        throw new Error(`An inventory entry needs a count of 1 or more: ${entry.id}`)
      }
      // Up through the containers it is in, to the character, without coming back round.
      const seen = new Set([entry.id])
      for (let at = entry.in; at !== ON_YOU;) {
        const container = byId.get(at)
        if (!container) throw new Error(`${entry.id} is in ${at}, which the sheet doesn't have`)
        if (seen.has(at)) throw new Error(`${entry.id} is inside itself`)
        seen.add(at)
        at = container.in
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

/**
 * The id of a stack of an item in a container. Two devices adding the same item to the same
 * container add to one stack. A container gets an id of its own.
 */
export const stackId = (item: ItemRef, into: string) => `${into}/${itemId(item)}`

/** Adds to an inventory entry, or takes from it; a new entry starts; one at 0 leaves. */
export function stepItem(
  inventory: InventoryEntry[],
  entry: Pick<InventoryEntry, 'id' | 'item' | 'in'>,
  by: number,
): InventoryEntry[] {
  wholeStep(by)
  const index = inventory.findIndex(({ id }) => id === entry.id)
  if (index === -1) {
    return by > 0 ? [...inventory, { ...entry, count: by, attuned: false }] : inventory
  }
  const count = Math.max(0, inventory[index].count + by)
  return count === 0
    ? inventory.toSpliced(index, 1)
    : inventory.with(index, { ...inventory[index], count })
}

/** Attunes to an item the PC holds, or ends the attunement; at most three at once. */
export function attune(
  inventory: InventoryEntry[],
  id: string,
  attuned: boolean,
): InventoryEntry[] {
  const index = inventory.findIndex((entry) => entry.id === id)
  if (index === -1) throw new Error(`The PC does not hold ${id}`)
  const next = inventory.with(index, { ...inventory[index], attuned })
  checkFields({ inventory: next })
  return next
}

/** An entry and everything inside it, however deep. */
function withContents(inventory: InventoryEntry[], id: string): InventoryEntry[] {
  const found = inventory.filter((entry) => entry.id === id)
  for (let at = 0; at < found.length; at++)
    found.push(...inventory.filter((entry) => entry.in === found[at]!.id))
  return found
}

/**
 * Takes `count` of an entry out of a PC's inventory to hand to someone: all of a container, with
 * what is in it, or some of a stack. Returns what is left and what goes, attunement ended.
 */
export function takeOut(inventory: InventoryEntry[], id: string, count: number) {
  const entry = inventory.find((candidate) => candidate.id === id)
  if (!entry) throw new Error(`The PC does not hold ${id}`)
  if (!Number.isInteger(count) || count < 1 || count > entry.count)
    throw new Error(`Can't give ${count} of ${entry.count}`)
  const going = withContents(inventory, id)
  const leaving = new Set(going.map((item) => item.id))
  const rest =
    going.length === 1 && count < entry.count
      ? inventory.map((item) => (item.id === id ? { ...item, count: item.count - count } : item))
      : inventory.filter((item) => !leaving.has(item.id))
  const handed = going.map((item) => ({
    ...item,
    attuned: false,
    ...(item.id === id ? { count } : {}),
  }))
  return { rest, handed }
}

/**
 * Puts what another PC handed over on this one: the item itself on them, what is inside it where
 * it was. A stack joins one of the same item they already have on them. With `unique`, a PC who
 * already has the item can't take another.
 */
export function handOver(
  inventory: InventoryEntry[],
  handed: InventoryEntry[],
  unique: boolean,
): InventoryEntry[] {
  const [given, ...inside] = handed
  if (!given) return inventory
  if (unique && inventory.some((entry) => itemId(entry.item) === itemId(given.item)))
    throw new Error(`They already have ${itemId(given.item)}`)
  if (inside.length || given.id !== stackId(given.item, given.in)) {
    const next = [...inventory, { ...given, in: ON_YOU }, ...inside]
    checkFields({ inventory: next })
    return next
  }
  return stepItem(
    inventory,
    { id: stackId(given.item, ON_YOU), item: given.item, in: ON_YOU },
    given.count,
  )
}

function wholeStep(by: number) {
  if (!Number.isInteger(by)) throw new Error(`A step must be a whole number, not ${by}`)
}

// --- A change: one player action as the store applies it -----------------------------------------

const optionalStep = v.optional(v.number())

/** A field a change sets, or clears with `null`. */
const settable = <Value>(validator: Validator<Value, 'required', string>) =>
  v.optional(v.union(validator, v.null()))

/**
 * One action on a sheet, applied in one go: counts move by a step, so two devices changing the
 * same sheet add up, and lists change by what joins or leaves. What a change did is undone by
 * applying the change the other way round (`changeBetween(after, before)`).
 */
export const sheetChange = v.object({
  /** Steps for the plain numbers. */
  step: v.optional(
    v.object({
      hp: optionalStep,
      tempHp: optionalStep,
      spentPactSlots: optionalStep,
      exhaustion: optionalStep,
      dmTokens: optionalStep,
      curseTokens: optionalStep,
    }),
  ),
  /** Steps for the spent counters. */
  spent: v.optional(v.array(v.object({ counter: spentCounter, key: v.string(), by: v.number() }))),
  /** Coins gained (or spent, when negative). */
  coins: v.optional(
    v.object({ cp: optionalStep, sp: optionalStep, gp: optionalStep, pp: optionalStep }),
  ),
  /** Inventory entries that grow or shrink; one that isn't there yet starts with what it is. */
  items: v.optional(
    v.array(v.object({ id: v.string(), item: itemRef, in: v.string(), by: v.number() })),
  ),
  /** Entries that go into another container, with whatever is inside them. */
  moves: v.optional(v.array(v.object({ id: v.string(), to: v.string() }))),
  attuned: v.optional(v.array(v.object({ id: v.string(), attuned: v.boolean() }))),
  addEffects: v.optional(v.array(effect)),
  /** Ids of the effects that end. */
  endEffects: v.optional(v.array(v.string())),
  /** Whole values that replace what is there; `null` clears an optional one. */
  set: v.optional(
    v.object({
      deathSaves: v.optional(deathSaves),
      heroicInspiration: v.optional(v.boolean()),
      prepared: v.optional(v.array(spellRef)),
      down: settable(down),
      concentration: settable(heldSpell),
      concentrationCheck: settable(concentrationCheck),
      lostConcentration: settable(heldSpell),
      companion: settable(companion),
    }),
  ),
})

export type SheetChange = Infer<typeof sheetChange>

/** One action on a ship's hold: the part of a sheet's change that moves items. */
export const holdChange = sheetChange.pick('items', 'moves')
export type HoldChange = Infer<typeof holdChange>

const STEPPED = ['hp', 'tempHp', 'spentPactSlots', 'exhaustion', 'dmTokens', 'curseTokens'] as const
const COUNTERS = ['spentSlots', 'spentUses', 'spentPools', 'spentHitDice'] as const
const COIN_KINDS = ['cp', 'sp', 'gp', 'pp'] as const

/** `null` clears, a value replaces, nothing keeps what is there. */
function settled<Value>(current: Value | undefined, next: Value | null | undefined) {
  return next === undefined ? current : (next ?? undefined)
}

/**
 * A sheet after a change. `now` stamps a concentration that starts. Throws when the result is not
 * a valid sheet.
 */
export function applyChange(fields: SheetFields, change: SheetChange, now: number): SheetFields {
  const next: SheetFields = { ...fields }
  for (const field of STEPPED) {
    const by = change.step?.[field]
    if (by !== undefined) next[field] = step(next[field] ?? 0, by, field)
  }
  if (next.maxHp !== undefined) next.hp = Math.min(next.hp, next.maxHp)
  for (const { counter, key, by } of change.spent ?? [])
    next[counter] = stepSpent(next[counter], key, by)
  if (change.coins) {
    const purse = { ...next.coins }
    for (const kind of COIN_KINDS) {
      const by = change.coins[kind]
      if (by === undefined) continue
      wholeStep(by)
      purse[kind] = Math.max(0, purse[kind] + by)
    }
    next.coins = purse
  }
  for (const { by, ...entry } of change.items ?? [])
    next.inventory = stepItem(next.inventory, entry, by)
  for (const { id, to } of change.moves ?? [])
    next.inventory = next.inventory.map((entry) => (entry.id === id ? { ...entry, in: to } : entry))
  for (const entry of change.attuned ?? []) {
    // The item may have left the inventory on another device since: nothing to attune to.
    if (next.inventory.some((held) => held.id === entry.id))
      next.inventory = attune(next.inventory, entry.id, entry.attuned)
  }
  if (change.endEffects?.length) {
    const ended = new Set(change.endEffects)
    next.effects = next.effects.filter(({ id }) => !ended.has(id))
  }
  if (change.addEffects?.length) {
    const present = new Set(next.effects.map(({ id }) => id))
    next.effects = [...next.effects, ...change.addEffects.filter(({ id }) => !present.has(id))]
  }
  const set = change.set
  if (set) {
    if (set.deathSaves) next.deathSaves = set.deathSaves
    if (set.heroicInspiration !== undefined) next.heroicInspiration = set.heroicInspiration
    if (set.prepared) next.prepared = set.prepared
    next.down = settled(next.down, set.down)
    next.concentrationCheck = settled(next.concentrationCheck, set.concentrationCheck)
    next.lostConcentration = settled(next.lostConcentration, set.lostConcentration)
    next.companion = settled(next.companion, set.companion)
    if (set.concentration !== undefined)
      next.concentration = set.concentration ? { ...set.concentration, started: now } : undefined
  }
  checkFields(next)
  return next
}

/**
 * A hold's inventory after a change, by the same rules as a character's. Everyone shares a hold, so
 * what a change takes may be gone by now: it is refused whole then, or a move would put things in a
 * chest that someone else already has.
 */
export function applyHoldChange(inventory: InventoryEntry[], change: HoldChange): InventoryEntry[] {
  checkEnough({ inventory, coins: freshSheet(0).coins }, change)
  return applyChange({ ...freshSheet(0), inventory }, change, 0).inventory
}

/**
 * Refuses a change that takes more items or coins than the sheet has. `applyChange` stops at zero,
 * which is right for one sheet but would make goods out of nothing when another sheet gets them.
 */
export function checkEnough(
  { inventory, coins }: Pick<SheetFields, 'inventory' | 'coins'>,
  change: SheetChange,
): void {
  for (const { id, by } of change.items ?? []) {
    const has = inventory.find((entry) => entry.id === id)?.count ?? 0
    if (has + by < 0) throw new Error(`Can't give ${-by} of ${has}`)
  }
  for (const kind of COIN_KINDS) {
    const by = change.coins?.[kind] ?? 0
    if (coins[kind] + by < 0) throw new Error(`Not enough: ${coins[kind]} ${kind}`)
  }
}

const sameJson = (left: unknown, right: unknown) => JSON.stringify(left) === JSON.stringify(right)

const sameHeld = (left: HeldSpell | undefined, right: HeldSpell | undefined) =>
  left?.spell.key === right?.spell.key &&
  left?.level === right?.level &&
  left?.effect === right?.effect

/**
 * The change that turns one sheet into another, or nothing when they are the same. Effects are
 * matched by id and items by what they are, so anything the two sheets do not mention (an effect
 * hidden from the player) is left alone.
 */
export function changeBetween(before: SheetFields, after: SheetFields): SheetChange | undefined {
  const change: SheetChange = {}

  const stepped = STEPPED.flatMap((field) =>
    (after[field] ?? 0) === (before[field] ?? 0)
      ? []
      : [[field, (after[field] ?? 0) - (before[field] ?? 0)] as const],
  )
  if (stepped.length) change.step = Object.fromEntries(stepped)

  const counters = COUNTERS.flatMap((counter) =>
    [...new Set([...Object.keys(before[counter]), ...Object.keys(after[counter])])].flatMap(
      (key) => {
        const by = (after[counter][key] ?? 0) - (before[counter][key] ?? 0)
        return by === 0 ? [] : [{ counter, key, by }]
      },
    ),
  )
  if (counters.length) change.spent = counters

  const purse = COIN_KINDS.flatMap((kind) =>
    after.coins[kind] === before.coins[kind]
      ? []
      : [[kind, after.coins[kind] - before.coins[kind]] as const],
  )
  if (purse.length) change.coins = Object.fromEntries(purse)

  const held = new Map(before.inventory.map((entry) => [entry.id, entry]))
  const kept = new Set(after.inventory.map(({ id }) => id))
  const items = [
    ...before.inventory
      .filter((entry) => !kept.has(entry.id))
      .map((entry) => ({ id: entry.id, item: entry.item, in: entry.in, by: -entry.count })),
    ...after.inventory.flatMap((entry) => {
      const by = entry.count - (held.get(entry.id)?.count ?? 0)
      return by === 0 ? [] : [{ id: entry.id, item: entry.item, in: entry.in, by }]
    }),
  ]
  if (items.length) change.items = items
  const moves = after.inventory.flatMap((entry) => {
    const was = held.get(entry.id)
    return was && was.in !== entry.in ? [{ id: entry.id, to: entry.in }] : []
  })
  if (moves.length) change.moves = moves
  const attuned = after.inventory.flatMap((entry) =>
    entry.attuned === (held.get(entry.id)?.attuned ?? false)
      ? []
      : [{ id: entry.id, attuned: entry.attuned }],
  )
  if (attuned.length) change.attuned = attuned

  const was = new Set(before.effects.map(({ id }) => id))
  const is = new Set(after.effects.map(({ id }) => id))
  const added = after.effects.filter(({ id }) => !was.has(id))
  const ended = before.effects.filter(({ id }) => !is.has(id)).map(({ id }) => id)
  if (added.length) change.addEffects = added
  if (ended.length) change.endEffects = ended

  const set: NonNullable<SheetChange['set']> = {}
  if (!sameJson(before.deathSaves, after.deathSaves)) set.deathSaves = after.deathSaves
  if (before.heroicInspiration !== after.heroicInspiration)
    set.heroicInspiration = after.heroicInspiration
  if (!sameJson(before.prepared, after.prepared)) set.prepared = after.prepared
  if (before.down !== after.down) set.down = after.down ?? null
  if (!sameHeld(before.concentration, after.concentration)) {
    const holding = after.concentration
    if (holding) {
      const { started: _started, ...spell } = holding
      set.concentration = spell
    } else set.concentration = null
  }
  if (!sameJson(before.concentrationCheck, after.concentrationCheck))
    set.concentrationCheck = after.concentrationCheck ?? null
  if (!sameHeld(before.lostConcentration, after.lostConcentration))
    set.lostConcentration = after.lostConcentration ?? null
  if (!sameJson(before.companion, after.companion)) set.companion = after.companion ?? null
  if (Object.keys(set).length) change.set = set

  return Object.keys(change).length ? change : undefined
}

/**
 * What came into or left a bag between two states of it, or nothing when it holds the same. Items
 * count over all containers, so moving things around the bag is no change.
 */
export function bagChangeBetween(
  before: Pick<SheetFields, 'inventory' | 'coins'>,
  after: Pick<SheetFields, 'inventory' | 'coins'>,
): BagChange | undefined {
  const steps = new Map<string, BagChange['items'][number]>()
  const count = (inventory: InventoryEntry[], sign: 1 | -1) => {
    for (const { item, count: held } of inventory) {
      const id = itemId(item)
      steps.set(id, { item, by: (steps.get(id)?.by ?? 0) + sign * held })
    }
  }
  count(before.inventory, -1)
  count(after.inventory, 1)
  const items = [...steps.values()].filter(({ by }) => by !== 0)
  const coins = Object.fromEntries(
    COIN_KINDS.flatMap((kind) => {
      const by = after.coins[kind] - before.coins[kind]
      return by === 0 ? [] : [[kind, by] as const]
    }),
  )
  return items.length || Object.keys(coins).length ? { items, coins } : undefined
}
