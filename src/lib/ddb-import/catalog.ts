import equipmentBooks from '#/data/library/equipment/_index'

import { spells } from '../library-spells'
import type { Catalog } from './draft'

/** The library spells and equipment a sheet's names are matched to. Loads every book. */
export function libraryCatalog(): Catalog {
  return {
    spells: Object.entries(spells).map(([key, spell]) => ({
      key,
      name: spell.name,
      level: spell.level,
      book: spell.publication.key,
    })),
    equipment: equipmentBooks.flatMap((book) =>
      Object.entries(book).map(([key, item]) => ({
        key,
        name: item.name,
        category: item.category,
        book: item.publication.key,
      })),
    ),
  }
}
