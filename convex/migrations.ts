import { internalMutation } from './_generated/server'
import { ON_YOU, type InventoryEntry } from './model'

/** An inventory entry as sheets stored it before every entry had an id and a container. */
type StoredEntry = Omit<InventoryEntry, 'id' | 'in'> & Partial<Pick<InventoryEntry, 'id' | 'in'>>

/**
 * For one release only: gives every stored inventory entry an id and puts it on the character,
 * merging two entries of the same item. A sheet whose entries all have ids is left as it is, so
 * running it again changes nothing. The deploy runs it once; the next release deletes it.
 */
export const containersAreItems = internalMutation({
  args: {},
  handler: async (ctx) => {
    const moved: string[] = []
    for (const sheet of await ctx.db.query('sheets').collect()) {
      const stored = sheet.inventory as StoredEntry[]
      if (stored.every((entry) => entry.id !== undefined && entry.in !== undefined)) continue
      const byId = new Map<string, InventoryEntry>()
      for (const entry of stored) {
        const id = `${ON_YOU}/${entry.item.ref}:${entry.item.key}`
        const was = byId.get(id)
        byId.set(id, {
          id,
          item: entry.item,
          in: ON_YOU,
          count: (was?.count ?? 0) + entry.count,
          attuned: Boolean(was?.attuned) || entry.attuned,
        })
      }
      await ctx.db.patch(sheet._id, { inventory: [...byId.values()] })
      moved.push(`${sheet.pc}: ${byId.size} entries`)
    }
    return moved
  },
})
