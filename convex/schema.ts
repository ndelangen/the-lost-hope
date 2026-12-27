import { defineSchema, defineTable } from 'convex/server'

import { bagLogEntry, hold, sheet } from './model'

export default defineSchema({
  /** One live sheet state per PC, keyed by the PC's campaign key. */
  sheets: defineTable(sheet).index('by_pc', ['pc']),
  /** What is in each ship's hold, one per vehicle, keyed by the vehicle's campaign key. */
  holds: defineTable(hold).index('by_vehicle', ['vehicle']),
  /** What came into and left each PC's bag and purse and each hold, one entry per change, never edited. */
  bagLog: defineTable(bagLogEntry).index('by_at', ['at']).index('by_undoes', ['undoes']),
})
