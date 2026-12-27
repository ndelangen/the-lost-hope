/* oxlint-disable no-underscore-dangle -- Convex names every document's id `_id` */
import { v } from 'convex/values'

import type { Doc } from './_generated/dataModel'
import { mutation, query, type MutationCtx, type QueryCtx } from './_generated/server'
import {
  applyChange,
  atMaxHp,
  checkEnough,
  bagChangeBetween,
  bagLogSource,
  checkFields,
  coin,
  effect,
  freshSheet,
  handOver,
  itemId,
  itemRef,
  sheetChange,
  sheetFields,
  spellRef,
  spentCounter,
  step,
  steppedField,
  stepSpent,
  takeOut,
  type BagLogEntry,
  type SheetFields,
} from './model'

const pc = v.string()

/** Every optional field of a sheet, unset: what a change that cleared one has to write. */
const clearedOptionals = {
  down: undefined,
  concentration: undefined,
  concentrationCheck: undefined,
  lostConcentration: undefined,
  companion: undefined,
} satisfies Partial<Record<keyof SheetFields, undefined>>

async function findSheet(ctx: QueryCtx, key: string) {
  return ctx.db
    .query('sheets')
    .withIndex('by_pc', (q) => q.eq('pc', key))
    .unique()
}

async function requireSheet(ctx: MutationCtx, key: string): Promise<Doc<'sheets'>> {
  const sheet = await findSheet(ctx, key)
  if (!sheet) throw new Error(`No live sheet for ${key} yet: create it first`)
  return sheet
}

/** Who changed a bag: the player from their sheet unless said otherwise. */
type Origin = Pick<BagLogEntry, 'source' | 'other' | 'undoes'>
const BY_PLAYER: Origin = { source: 'player' }

/**
 * Logs what a write brings into or takes out of a PC's bag, and returns the entry's id; nothing
 * when it holds the same.
 */
async function logBag(
  ctx: MutationCtx,
  sheet: Doc<'sheets'>,
  after: Partial<SheetFields>,
  origin: Origin,
) {
  const change = bagChangeBetween(sheet, {
    inventory: after.inventory ?? sheet.inventory,
    coins: after.coins ?? sheet.coins,
  })
  return change
    ? ctx.db.insert('bagLog', { pc: sheet.pc, at: Date.now(), ...origin, ...change })
    : undefined
}

async function save(
  ctx: MutationCtx,
  sheet: Doc<'sheets'>,
  change: Partial<SheetFields>,
  origin = BY_PLAYER,
) {
  checkFields(change)
  await logBag(ctx, sheet, change, origin)
  await ctx.db.patch(sheet._id, { ...change, updatedAt: Date.now() })
}

/** Every change to a PC's bag or purse from a moment on, oldest first. */
export const bagLog = query({
  args: { since: v.number() },
  handler: (ctx, args) =>
    ctx.db
      .query('bagLog')
      .withIndex('by_at', (q) => q.gte('at', args.since))
      .collect(),
})

/** One PC's live sheet state, or null before it is created. */
export const get = query({
  args: { pc },
  handler: (ctx, args) => findSheet(ctx, args.pc),
})

/** The PCs who hold an item, with how many in all their containers and whether they are attuned. */
export const holders = query({
  args: { item: itemRef },
  handler: async (ctx, args) => {
    const id = itemId(args.item)
    const sheets = await ctx.db.query('sheets').collect()
    return sheets.flatMap((sheet) => {
      const held = sheet.inventory.filter((entry) => itemId(entry.item) === id)
      return held.length
        ? [
            {
              pc: sheet.pc,
              count: held.reduce((sum, entry) => sum + entry.count, 0),
              attuned: held.some((entry) => entry.attuned),
            },
          ]
        : []
    })
  },
})

/**
 * Starts a PC's live sheet rested, at the given HP (their max HP from the build) and with the
 * spells the build has them prepare.
 */
export const create = mutation({
  args: { pc, hp: v.number(), prepared: v.optional(v.array(spellRef)) },
  handler: async (ctx, args) => {
    const existing = await findSheet(ctx, args.pc)
    if (existing) return existing._id
    return ctx.db.insert('sheets', {
      pc: args.pc,
      ...freshSheet(args.hp),
      prepared: args.prepared ?? [],
      updatedAt: Date.now(),
    })
  },
})

/**
 * Counts a sheet's hit points at the build's maximum, once that changed: see `atMaxHp`. Doing it
 * again changes nothing.
 */
export const matchMaxHp = mutation({
  args: { pc, maxHp: v.number(), unrecorded: v.optional(v.number()) },
  handler: async (ctx, args) => {
    const {
      _id,
      _creationTime,
      pc: _pc,
      updatedAt: _updatedAt,
      ...fields
    } = await requireSheet(ctx, args.pc)
    const { hp, maxHp } = atMaxHp(fields, args.maxHp, args.unrecorded)
    if (hp === fields.hp && maxHp === fields.maxHp) return
    checkFields({ hp, maxHp })
    await ctx.db.patch(_id, { hp, maxHp, updatedAt: Date.now() })
  },
})

/** Sets whole fields at once: `{ hp: 12 }`, `{ deathSaves: { successes: 1, failures: 0 } }`. */
export const set = mutation({
  args: { pc, fields: v.object(sheetFields).partial() },
  handler: async (ctx, args) => {
    await save(ctx, await requireSheet(ctx, args.pc), args.fields)
  },
})

/**
 * Applies a player's action, or several in order, as one write: the whole of it lands or none of
 * it. An undo is the same call with the changes the other way round. `source` says who made it, for
 * the bag log.
 */
export const change = mutation({
  args: { pc, changes: v.array(sheetChange), source: v.optional(bagLogSource) },
  handler: async (ctx, args) => {
    const sheet = await requireSheet(ctx, args.pc)
    const now = Date.now()
    const { _id, _creationTime, pc: _pc, updatedAt: _updatedAt, ...fields } = sheet
    const next = args.changes.reduce((current, entry) => applyChange(current, entry, now), fields)
    await logBag(ctx, sheet, next, { source: args.source ?? 'player' })
    // Spread first so an optional field the changes cleared is written as undefined, which unsets it.
    await ctx.db.patch(_id, { ...clearedOptionals, ...next, updatedAt: now })
  },
})

/** Whether a log entry was taken back by one that still counts, not taken back itself. */
async function isTakenBack(ctx: QueryCtx, id: string): Promise<boolean> {
  const undoing = await ctx.db
    .query('bagLog')
    .withIndex('by_undoes', (q) => q.eq('undoes', id))
    .collect()
  const undone = await Promise.all(undoing.map((entry) => isTakenBack(ctx, entry._id)))
  return undone.includes(false)
}

/**
 * Changes several PCs' sheets in one write: all of it lands or none of it. The DM's bag board uses
 * it to move things between PCs and to take a logged change back. `other` names the PC the things
 * went to or came from, and `undoes` the log entry this takes back. A hand-over is
 * refused when the giver no longer has that much, and so is taking back an entry twice. Returns each
 * write's log entry id in order, or null for a write the log has nothing on.
 */
export const changeSeveral = mutation({
  args: {
    writes: v.array(
      v.object({
        pc,
        changes: v.array(sheetChange),
        other: v.optional(v.string()),
        undoes: v.optional(v.string()),
      }),
    ),
    source: v.optional(bagLogSource),
  },
  handler: async (ctx, args) => {
    const now = Date.now()
    if (new Set(args.writes.map((write) => write.pc)).size !== args.writes.length)
      throw new Error('Each PC can be changed once in one write')
    const logged: (string | null)[] = []
    // One after the other: each write reads the sheet as the store has it.
    /* oxlint-disable no-await-in-loop */
    for (const write of args.writes) {
      const sheet = await requireSheet(ctx, write.pc)
      const { _id, _creationTime, pc: _pc, updatedAt: _updatedAt, ...fields } = sheet
      if (write.other) for (const entry of write.changes) checkEnough(fields, entry)
      if (write.undoes && (await isTakenBack(ctx, write.undoes)))
        throw new Error('That change was already taken back')
      const next = write.changes.reduce(
        (current, entry) => applyChange(current, entry, now),
        fields,
      )
      const entry = await logBag(ctx, sheet, next, {
        source: args.source ?? 'player',
        ...(write.other ? { other: write.other } : {}),
        ...(write.undoes ? { undoes: write.undoes } : {}),
      })
      logged.push(entry ?? null)
      await ctx.db.patch(_id, { ...clearedOptionals, ...next, updatedAt: now })
    }
    /* oxlint-enable no-await-in-loop */
    return logged
  },
})

/** Every PC's live sheet: what the DM watches at the table. */
export const all = query({
  args: {},
  handler: (ctx) => ctx.db.query('sheets').collect(),
})

/** The PCs who have a live sheet: who another player can hand things to. */
export const pcs = query({
  args: {},
  handler: async (ctx) => (await ctx.db.query('sheets').collect()).map((sheet) => sheet.pc),
})

/**
 * One PC hands some of an item to another, in one write: the whole of a container with what is in
 * it, or some of a stack. It lands on the other PC, unattuned. `unique` says the item is one of a
 * kind, which the store can't tell by itself: then a PC who already has one can't take it.
 */
export const give = mutation({
  args: { from: pc, to: pc, id: v.string(), count: v.number(), unique: v.boolean() },
  handler: async (ctx, args) => {
    if (args.from === args.to) throw new Error('Giving to yourself changes nothing')
    const giver = await requireSheet(ctx, args.from)
    const taker = await requireSheet(ctx, args.to)
    const { rest, handed } = takeOut(giver.inventory, args.id, args.count)
    const inventory = handOver(taker.inventory, handed, args.unique)
    await save(ctx, giver, { inventory: rest }, { source: 'player', other: args.to })
    await save(ctx, taker, { inventory }, { source: 'player', other: args.from })
  },
})

/** One PC hands coins of one kind to another, in one write; never more than they have. */
export const giveCoins = mutation({
  args: { from: pc, to: pc, coin, amount: v.number() },
  handler: async (ctx, args) => {
    if (args.from === args.to) throw new Error('Giving to yourself changes nothing')
    if (!Number.isInteger(args.amount) || args.amount < 1)
      throw new Error(`Give a whole number of coins, not ${args.amount}`)
    const giver = await requireSheet(ctx, args.from)
    const taker = await requireSheet(ctx, args.to)
    if (giver.coins[args.coin] < args.amount)
      throw new Error(`Not enough: ${giver.coins[args.coin]} ${args.coin}`)
    const purse = (sheet: Doc<'sheets'>, by: number) => ({
      coins: { ...sheet.coins, [args.coin]: sheet.coins[args.coin] + by },
    })
    await save(ctx, giver, purse(giver, -args.amount), { source: 'player', other: args.to })
    await save(ctx, taker, purse(taker, args.amount), { source: 'player', other: args.from })
  },
})

/** Ends concentration. */
export const endConcentration = mutation({
  args: { pc },
  handler: async (ctx, args) => {
    const sheet = await requireSheet(ctx, args.pc)
    await ctx.db.patch(sheet._id, {
      concentration: undefined,
      concentrationCheck: undefined,
      updatedAt: Date.now(),
    })
  },
})

/**
 * Steps HP, temp HP, spent pact slots, exhaustion or a token count; never below 0, nor above `max`
 * when given.
 */
export const adjust = mutation({
  args: { pc, field: steppedField, by: v.number(), max: v.optional(v.number()) },
  handler: async (ctx, args) => {
    const sheet = await requireSheet(ctx, args.pc)
    await save(ctx, sheet, {
      [args.field]: step(sheet[args.field] ?? 0, args.by, args.field, args.max),
    })
  },
})

/** Steps one spent counter: a slot level, an ability's uses or pool, or a Hit Die size. */
export const adjustSpent = mutation({
  args: {
    pc,
    counter: spentCounter,
    key: v.string(),
    by: v.number(),
    max: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const sheet = await requireSheet(ctx, args.pc)
    await save(ctx, sheet, {
      [args.counter]: stepSpent(sheet[args.counter], args.key, args.by, args.max),
    })
  },
})

/** Adds or takes away coins of one kind; never below 0. */
export const adjustCoins = mutation({
  args: { pc, coin, by: v.number() },
  handler: async (ctx, args) => {
    const sheet = await requireSheet(ctx, args.pc)
    if (!Number.isInteger(args.by)) throw new Error(`A step must be a whole number, not ${args.by}`)
    const coins = { ...sheet.coins, [args.coin]: Math.max(0, sheet.coins[args.coin] + args.by) }
    await save(ctx, sheet, { coins })
  },
})

/** Puts an effect on the PC. */
export const addEffect = mutation({
  args: { pc, effect: effect.omit('id') },
  handler: async (ctx, args) => {
    const sheet = await requireSheet(ctx, args.pc)
    const id = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`
    await save(ctx, sheet, { effects: [...sheet.effects, { ...args.effect, id }] })
    return id
  },
})

/** The DM hides an effect from the player's sheet, or shows it to them. */
export const setHidden = mutation({
  args: { pc, id: v.string(), hidden: v.boolean() },
  handler: async (ctx, args) => {
    const sheet = await requireSheet(ctx, args.pc)
    await save(ctx, sheet, {
      effects: sheet.effects.map((entry) =>
        entry.id === args.id ? { ...entry, hiddenFromPlayer: args.hidden } : entry,
      ),
    })
  },
})

/** Takes an effect off the PC. */
export const removeEffect = mutation({
  args: { pc, id: v.string() },
  handler: async (ctx, args) => {
    const sheet = await requireSheet(ctx, args.pc)
    await save(ctx, sheet, { effects: sheet.effects.filter(({ id }) => id !== args.id) })
  },
})
