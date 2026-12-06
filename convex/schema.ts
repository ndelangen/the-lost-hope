import { defineSchema, defineTable } from 'convex/server'

import { sheet } from './model'

export default defineSchema({
  /** One live sheet state per PC, keyed by the PC's campaign key. */
  sheets: defineTable(sheet).index('by_pc', ['pc']),
})
