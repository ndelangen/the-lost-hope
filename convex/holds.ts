import { v } from 'convex/values'

import { tableMutation, tableQuery } from './access'
import { requireHold, requireSheet, save, saveHold } from './bags'
import { applyHoldChange, handOver, holdChange, takeOut } from './model'

const vehicle = v.string()

/** Every ship's hold that has had something in it. */
export const all = tableQuery({
  args: {},
  handler: (ctx) => ctx.db.query('holds').collect(),
})

/** What is in one ship's hold; a hold nobody has used yet is empty. */
export const get = tableQuery({
  args: { vehicle },
  handler: async (ctx, args) => (await requireHold(ctx, args.vehicle)).inventory,
})

/** Applies a player's action on a hold as one write. An undo is the same call the other way round. */
export const change = tableMutation({
  args: { vehicle, changes: v.array(holdChange) },
  handler: async (ctx, args) => {
    const hold = await requireHold(ctx, args.vehicle)
    const inventory = args.changes.reduce(applyHoldChange, hold.inventory)
    await saveHold(ctx, hold, inventory, { source: 'player' })
  },
})

const handArgs = { vehicle, pc: v.string(), id: v.string(), count: v.number(), unique: v.boolean() }

/** A PC puts some of an item in a ship's hold, in one write: a container goes with what is in it. */
export const stow = tableMutation({
  args: handArgs,
  handler: async (ctx, args) => {
    const sheet = await requireSheet(ctx, args.pc)
    const hold = await requireHold(ctx, args.vehicle)
    const { rest, handed } = takeOut(sheet.inventory, args.id, args.count)
    const inventory = handOver(hold.inventory, handed, args.unique)
    await save(ctx, sheet, { inventory: rest }, { source: 'player', otherVehicle: args.vehicle })
    await saveHold(ctx, hold, inventory, { source: 'player', other: args.pc })
  },
})

/** Some of an item goes from a ship's hold to a PC, in one write. It lands on them. */
export const take = tableMutation({
  args: handArgs,
  handler: async (ctx, args) => {
    const sheet = await requireSheet(ctx, args.pc)
    const hold = await requireHold(ctx, args.vehicle)
    const { rest, handed } = takeOut(hold.inventory, args.id, args.count)
    const inventory = handOver(sheet.inventory, handed, args.unique)
    await saveHold(ctx, hold, rest, { source: 'player', other: args.pc })
    await save(ctx, sheet, { inventory }, { source: 'player', otherVehicle: args.vehicle })
  },
})
