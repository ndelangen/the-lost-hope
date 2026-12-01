import MiniSearch, { type SearchResult } from 'minisearch'

/**
 * The one search engine every search box uses: ranked (BM25), typo-tolerant, and matching the last
 * word as a prefix while someone types. Callers choose the fields and how much each one counts.
 */

/** Lowercase and accent-free, so "Élan" finds "elan". */
export function normalizeSearchText(text: string) {
  return text.normalize('NFKD').replaceAll(/\p{M}/gu, '').toLowerCase()
}

export type SearchDoc = { id: string }

export function createSearchIndex<Doc extends SearchDoc>(fields: readonly (keyof Doc & string)[]) {
  return new MiniSearch<Doc>({
    fields: [...fields],
    storeFields: [],
    processTerm: (term) => normalizeSearchText(term) || null,
  })
}

export type RankOptions = {
  /** How much a match in each field counts; fields left out are not searched. */
  boost: Readonly<Record<string, number>>
  /**
   * Forgive typos when the words as typed find few entries: one wrong letter in a word of four,
   * more in longer words.
   */
  fuzzy?: boolean
  filter?: (id: string) => boolean
  /** The searchable name of an entry, so an exact or leading name match ranks first. */
  nameOf?: (id: string) => string | undefined
}

export type Ranked = {
  results: SearchResult[]
  /** Whether no entry held every word, so the results hold only some of them. */
  partial: boolean
}

/** Below this many hits for the words as typed, search also forgives typos. */
const FEW = 5

/** Entries matching every word, best first; failing that, entries matching any of them. */
export function rankSearch(index: MiniSearch, query: string, options: RankOptions): Ranked {
  const term = normalizeSearchText(query.trim())
  if (!term) return { results: [], partial: false }
  const { boost, fuzzy = true, filter, nameOf } = options
  const run = (combineWith: 'AND' | 'OR', forgive: boolean) =>
    index.search(term, {
      fields: Object.keys(boost),
      boost: { ...boost },
      combineWith,
      prefix: (word, at, words) => at === words.length - 1 && word.length > 1,
      fuzzy: forgive ? (word) => (word.length > 4 ? 0.2 : word.length > 3 ? 1 : false) : false,
      weights: { fuzzy: 0.45, prefix: 0.6 },
      filter: filter ? (result) => filter(result.id as string) : undefined,
      boostDocument: nameOf
        ? (id) => {
            const name = normalizeSearchText(nameOf(id as string) ?? '')
            return name === term ? 3 : name.startsWith(term) ? 1.6 : 1
          }
        : undefined,
    })
  // Typos are forgiven only when the words as typed find little: "troll" should not also find
  // every "roll" in the rules text, but "beholdr" should find the beholder.
  const exact = run('AND', false)
  if (!fuzzy || exact.length >= FEW) return { results: exact, partial: false }
  const results = run('AND', true)
  if (results.length || !term.includes(' ')) return { results, partial: false }
  return { results: run('OR', fuzzy), partial: true }
}
