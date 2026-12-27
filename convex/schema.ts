import { defineSchema, defineTable } from 'convex/server'

import { bagLogEntry, sheet } from './model'

export default defineSchema({
  /** One live sheet state per PC, keyed by the PC's campaign key. */
  sheets: defineTable(sheet).index('by_pc', ['pc']),
  /** What came into and left each PC's bag and purse, one entry per change, never edited. */
  bagLog: defineTable(bagLogEntry).index('by_at', ['at']).index('by_undoes', ['undoes']),
})
