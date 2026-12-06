import { defineSchema, defineTable } from 'convex/server'

import { sheet } from './model'

export default defineSchema(
  {
    /** One live sheet state per PC, keyed by the PC's campaign key. */
    sheets: defineTable(sheet).index('by_pc', ['pc']),
  },
  // For one release only: the stored sheets still have inventory entries without an id or a
  // container until `migrations:containersAreItems` has run. The next release turns it back on.
  { schemaValidation: false },
)
