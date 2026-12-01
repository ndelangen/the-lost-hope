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
  /** How much an entry matters on its own, such as how often the story points at it; 1 is plain. */
  weightOf?: (id: string) => number
  /**
   * When no entry holds every word, list those holding some of them, marked `partial`. Only for
   * a results page that says so; a list would show them as if they matched.
   */
  anyWord?: boolean
}

export type Ranked = {
  results: SearchResult[]
  /** Whether no entry held every word, so the results hold only some of them. */
  partial: boolean
}

/**
 * How much an entry's name lifts it: most for the name itself, then a name that starts with the
 * words as a whole word ("Light 13th Marshal" over "Light's Unidentified Drops"), shorter names
 * first, so the thing itself beats what is named after it.
 */
export function nameBoost(name: string, term: string) {
  if (name === term) return 3
  if (!name.startsWith(term)) return 1
  const wholeWord = /^[\s,(:-]/u.test(name.slice(term.length))
  return (wholeWord ? 1.9 : 1.6) * (1 + (0.3 * term.length) / name.length)
}

/** Below this many hits for the words as typed, search also forgives typos. */
const FEW = 5

/** Entries matching every word, best first; failing that, if asked, those matching any of them. */
export function rankSearch(index: MiniSearch, query: string, options: RankOptions): Ranked {
  const term = normalizeSearchText(query.trim())
  if (!term) return { results: [], partial: false }
  const { boost, fuzzy = true, filter, nameOf, weightOf, anyWord = false } = options
  const run = (combineWith: 'AND' | 'OR', forgive: boolean) =>
    index.search(term, {
      fields: Object.keys(boost),
      boost: { ...boost },
      combineWith,
      // The last word may be half typed. A lone letter after other words is a prefix too, so
      // "fire b" keeps its list while the next letter comes.
      prefix: (word, at, words) => at === words.length - 1 && (word.length > 1 || at > 0),
      fuzzy: forgive ? (word) => (word.length > 4 ? 0.2 : word.length > 3 ? 1 : false) : false,
      weights: { fuzzy: 0.45, prefix: 0.6 },
      filter: filter ? (result) => filter(result.id as string) : undefined,
      boostDocument:
        nameOf || weightOf
          ? (id) =>
              (nameOf ? nameBoost(normalizeSearchText(nameOf(id as string) ?? ''), term) : 1) *
              (weightOf?.(id as string) ?? 1)
          : undefined,
    })
  // Typos are forgiven only when the words as typed find little: "troll" should not also find
  // every "roll" in the rules text, but "beholdr" should find the beholder.
  const exact = run('AND', false)
  if (!fuzzy || exact.length >= FEW) return { results: exact, partial: false }
  const results = run('AND', true)
  if (results.length || !anyWord || !term.includes(' ')) return { results, partial: false }
  return { results: run('OR', fuzzy), partial: true }
}

type ListIndex = { index: MiniSearch<{ id: string; name: string; text: string }>; names: string[] }

/** Indexes of the short lists pickers search, kept while the list itself is. */
const listIndexes = new WeakMap<readonly unknown[], ListIndex>()

/**
 * A short list's items matching a query, best first, the way every other search ranks: for the
 * pickers that find one thing by name, such as a shop's stock or an encounter's enemies. `textOf`
 * adds words that should find an item without being its name.
 */
export function rankList<Item>(
  items: readonly Item[],
  query: string,
  nameOf: (item: Item) => string,
  textOf: (item: Item) => string = () => '',
): Item[] {
  if (!query.trim()) return [...items]
  let list = listIndexes.get(items)
  if (!list) {
    const index = createSearchIndex<{ id: string; name: string; text: string }>(['name', 'text'])
    const names = items.map(nameOf)
    index.addAll(
      items.map((item, at) => ({ id: String(at), name: names[at]!, text: textOf(item) })),
    )
    list = { index, names }
    listIndexes.set(items, list)
  }
  const { names } = list
  return rankSearch(list.index, query, {
    boost: { name: 3, text: 1 },
    nameOf: (id) => names[Number(id)],
  }).results.map(({ id }) => items[Number(id)]!)
}

/** Where a search matched inside a piece of text: `[start, end)` character ranges. */
export type MatchRanges = readonly (readonly [number, number])[]

/**
 * The words of `text` a search matched, as character ranges for highlighting. `terms` are the
 * indexed words a result matched (after typo forgiveness and prefixes), as the engine returns
 * them; a word of the text matches when it normalizes to one of them.
 */
export function highlightRanges(text: string, terms: Iterable<string>): MatchRanges {
  const wanted = new Set(terms)
  if (!wanted.size) return []
  const ranges: [number, number][] = []
  for (const word of text.matchAll(/[\p{L}\p{N}]+(?:['’][\p{L}\p{N}]+)*/gu)) {
    if (wanted.has(normalizeSearchText(word[0])))
      ranges.push([word.index, word.index + word[0].length])
    else {
      // MiniSearch's tokenizer splits on apostrophes too, so "Jim’s" is indexed as "jim" and "s".
      let at = word.index
      for (const part of word[0].split(/['’]/u)) {
        if (part && wanted.has(normalizeSearchText(part))) ranges.push([at, at + part.length])
        at += part.length + 1
      }
    }
  }
  return ranges
}

/**
 * `rankList`, with the character ranges each item's name matched and the indexed words it
 * matched (for `highlightRanges` on any other text of it), for lists that highlight.
 */
export function rankListMatches<Item>(
  items: readonly Item[],
  query: string,
  nameOf: (item: Item) => string,
  textOf: (item: Item) => string = () => '',
): { item: Item; name: MatchRanges; terms: readonly string[] }[] {
  if (!query.trim()) return items.map((item) => ({ item, name: [], terms: [] }))
  rankList(items, query, nameOf, textOf)
  const list = listIndexes.get(items)!
  return rankSearch(list.index, query, {
    boost: { name: 3, text: 1 },
    nameOf: (id) => list.names[Number(id)],
  }).results.map(({ id, terms }) => ({
    item: items[Number(id)]!,
    name: highlightRanges(list.names[Number(id)]!, terms),
    terms,
  }))
}
