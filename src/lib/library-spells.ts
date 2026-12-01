import books from '#/data/library/spells/_index'
import type { EntityRef } from '#/definitions/kind'
import type { Spell } from '#/definitions/library'

import { createSearchIndex, rankSearch } from './search/engine'

/** Every spell the library holds, by spell key. */
export const spells: Readonly<Record<string, Spell>> = Object.assign({}, ...books)

export function spellOf(ref: EntityRef<'spell'>): Spell {
  const spell = Object.hasOwn(spells, ref.key) ? spells[ref.key] : undefined
  if (!spell) throw new Error(`Unknown spell: ${ref.key}`)
  return spell
}

export { spellLevelLabel } from './spell-level-label'

/** How the spell list is ordered when nobody is searching it. */
export const SPELL_SORTS = { level: 'Level, then name', name: 'Name, A to Z' } as const

export type SpellSort = keyof typeof SPELL_SORTS

export type SpellFilters = {
  q?: string
  /** Leave it out for level order. */
  sort?: 'name'
  level?: number
  school?: string
  spellClass?: string
  book?: string
}

type IndexedSpell = { id: string; name: string; filed: string; text: string }

let spellIndex: ReturnType<typeof createSearchIndex<IndexedSpell>> | undefined

/** The ranked search over every spell: its name, school and classes, and its text. */
function spellSearch() {
  if (!spellIndex) {
    spellIndex = createSearchIndex<IndexedSpell>(['name', 'filed', 'text'])
    spellIndex.addAll(
      Object.entries(spells).map(([key, spell]) => ({
        id: key,
        name: spell.name,
        filed: [spell.school, ...spell.classes].join(' '),
        text: spell.text
          .flat()
          .map((part) => (typeof part === 'string' ? part : ''))
          .join(' '),
      })),
    )
  }
  return spellIndex
}

/** Spells matching a search, best match first, or in the chosen order without one. */
export function browseSpells({ q, sort, level, school, spellClass, book }: SpellFilters) {
  const scores = q?.trim()
    ? new Map(
        rankSearch(spellSearch(), q, {
          boost: { name: 6, filed: 2, text: 1 },
          nameOf: (key) => spells[key]?.name,
        }).results.map(({ id, score, terms }) => [id as string, { score, terms }]),
      )
    : undefined
  return (
    Object.entries(spells)
      .filter(([key, spell]) => {
        if (scores && !scores.has(key)) return false
        if (level !== undefined && spell.level !== level) return false
        if (school && spell.school !== school) return false
        if (spellClass && !spell.classes.includes(spellClass)) return false
        if (book && spell.publication.key !== book) return false
        return true
      })
      // `terms`: the indexed words a search matched, for `highlightRanges`.
      .map(([key, spell]) => ({ key, spell, terms: scores?.get(key)?.terms ?? [] }))
      .toSorted(
        (left, right) =>
          (scores ? scores.get(right.key)!.score - scores.get(left.key)!.score : 0) ||
          (sort === 'name' ? 0 : left.spell.level - right.spell.level) ||
          left.spell.name.localeCompare(right.spell.name),
      )
  )
}

/** The values each spell filter can take, for the filter menus. */
export function spellFacets() {
  const all = Object.values(spells)
  return {
    classes: [...new Set(all.flatMap(({ classes }) => classes))]
      .filter((name) => name !== '—')
      .toSorted(),
    books: [...new Set(all.map(({ publication }) => publication.key))],
  }
}
