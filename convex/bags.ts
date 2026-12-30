/* oxlint-disable no-underscore-dangle -- Convex names every document's id `_id` */
import type { Doc } from './_generated/dataModel'
import type { QueryCtx } from './_generated/server'
import type { TableMutationCtx } from './access'
import {
  bagChangeBetween,
  checkFields,
  type BagLogEntry,
  type InventoryEntry,
  type SheetFields,
} from './model'

/**
 * Reading and writing the two kinds of bag, a PC's sheet and a ship's hold, with each change logged
 * in the same write. No functions of its own: `sheets.ts` and `holds.ts` call these.
 */

export async function findSheet(ctx: QueryCtx, key: string) {
  return ctx.db
    .query('sheets')
    .withIndex('by_pc', (q) => q.eq('pc', key))
    .unique()
}

export async function requireSheet(ctx: TableMutationCtx, key: string): Promise<Doc<'sheets'>> {
  const sheet = await findSheet(ctx, key)
  if (!sheet) throw new Error(`No live sheet for ${key} yet: create it first`)
  return sheet
}

/** Who changed a bag: the player from their sheet unless said otherwise. */
export type Origin = Pick<BagLogEntry, 'source' | 'other' | 'otherVehicle' | 'undoes'>
const BY_PLAYER: Origin = { source: 'player' }

/**
 * Logs what a write brings into or takes out of a PC's bag, and returns the entry's id; nothing
 * when it holds the same.
 */
export async function logBag(
  ctx: TableMutationCtx,
  sheet: Doc<'sheets'>,
  after: Partial<SheetFields>,
  origin: Origin,
) {
  const change = bagChangeBetween(sheet, {
    inventory: after.inventory ?? sheet.inventory,
    coins: after.coins ?? sheet.coins,
  })
  return change
    ? ctx.db.insert('bagLog', {
        pc: sheet.pc,
        at: Date.now(),
        person: ctx.person,
        ...origin,
        ...change,
      })
    : undefined
}

export async function save(
  ctx: TableMutationCtx,
  sheet: Doc<'sheets'>,
  change: Partial<SheetFields>,
  origin = BY_PLAYER,
) {
  checkFields(change)
  await logBag(ctx, sheet, change, origin)
  await ctx.db.patch(sheet._id, { ...change, updatedAt: Date.now() })
}

/** A ship's hold as stored, or an empty one the first write creates. */
export type Hold = Pick<Doc<'holds'>, 'vehicle' | 'inventory'> & { _id?: Doc<'holds'>['_id'] }

/** A ship's hold; one nobody has put anything in yet is empty. */
export async function requireHold(ctx: QueryCtx, vehicle: string): Promise<Hold> {
  const stored = await ctx.db
    .query('holds')
    .withIndex('by_vehicle', (q) => q.eq('vehicle', vehicle))
    .unique()
  return stored ?? { vehicle, inventory: [] }
}

const NO_COINS = { cp: 0, sp: 0, gp: 0, pp: 0 }

/** Writes a hold's new contents and logs what came in or left; returns the log entry's id. */
export async function saveHold(
  ctx: TableMutationCtx,
  hold: Hold,
  inventory: InventoryEntry[],
  origin: Origin,
) {
  checkFields({ inventory })
  const { vehicle } = hold
  const change = bagChangeBetween(
    { inventory: hold.inventory, coins: NO_COINS },
    { inventory, coins: NO_COINS },
  )
  const at = Date.now()
  if (hold._id) await ctx.db.patch(hold._id, { inventory, updatedAt: at })
  else await ctx.db.insert('holds', { vehicle, inventory, updatedAt: at })
  return change
    ? ctx.db.insert('bagLog', { vehicle, at, person: ctx.person, ...origin, ...change })
    : undefined
}
