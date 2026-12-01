import MiniSearch, { type SearchResult } from 'minisearch'

import {
  libraryCatalogTypes,
  libraryPlayerTypes,
  libraryRecords,
  loadLibraryIndex,
  loadLibrarySearch,
  searchWords,
  type LibraryType,
} from './published-library-data'

/**
 * Prototype: ranked, typo-tolerant full-text search over the published library with MiniSearch.
 * It builds its index in the browser from the browsing index and the printed-text words the
 * library search already loads, so it adds no download beyond the engine (~7 KB gzipped).
 */

type Doc = {
  id: string
  type: LibraryType
  slug: string
  name: string
  summary: string
  /** Groups, creature type and printing labels: what an entry is filed under. */
  filed: string
  /** Printed text a player may read. */
  body: string
  /** Printed text only the DM sees. */
  gm: string
}

export type FullTextHit = {
  type: LibraryType
  slug: string
  name: string
  summary: string
  score: number
  /** Each query word, and the indexed words and fields it matched. */
  matched: { term: string; fields: string[] }[]
}

export type FullTextResult = {
  hits: FullTextHit[]
  total: number
  /** Whether no entry held every word, so the hits hold only some of them. */
  partial: boolean
  ms: number
}

export type FullTextOptions = {
  dm: boolean
  type?: LibraryType
  fuzzy: boolean
}

function normalize(text: string) {
  return text.normalize('NFKD').replaceAll(/\p{M}/gu, '').toLowerCase()
}

const FIELDS = ['name', 'filed', 'summary', 'body', 'gm'] as const

type Built = { search: MiniSearch<Doc>; docs: Map<string, Doc>; buildMs: number }

const built = new Map<boolean, Promise<Built>>()

function sectionsText(sections: readonly { title: string; lines: readonly string[] }[] = []) {
  return sections.flatMap(({ title, lines }) => [title, ...lines]).join(' ')
}

async function build(dm: boolean): Promise<Built> {
  const types = dm ? libraryCatalogTypes : libraryPlayerTypes
  await Promise.all([loadLibraryIndex(types), loadLibrarySearch()])
  const started = performance.now()
  const docs = new Map<string, Doc>()
  for (const record of libraryRecords(types)) {
    if (!dm && record.gmOnly) continue
    const id = `${record.type}/${record.slug}`
    const printed = searchWords.get(id)
    const groups = record.groups ?? [record.group]
    docs.set(id, {
      id,
      type: record.type,
      slug: record.slug,
      name: record.name,
      summary: record.summary,
      filed: [
        ...groups,
        record.creature?.type ?? '',
        ...record.printings.flatMap(({ label, variantName }) => [label, variantName ?? '']),
      ].join(' '),
      // Rules carry their text in the index; every other type's comes from the search words.
      body: printed?.player ?? record.printings.map(({ player }) => sectionsText(player)).join(' '),
      gm: dm ? (printed?.gm ?? record.printings.map(({ gm }) => sectionsText(gm)).join(' ')) : '',
    })
  }
  const search = new MiniSearch<Doc>({
    fields: [...FIELDS],
    storeFields: [],
    processTerm: (term) => normalize(term) || null,
  })
  // In chunks, so the page stays responsive while some twelve thousand entries go in.
  await search.addAllAsync([...docs.values()], { chunkSize: 500 })
  return { search, docs, buildMs: performance.now() - started }
}

function builtFor(dm: boolean) {
  let pending = built.get(dm)
  if (!pending) {
    pending = build(dm)
    built.set(dm, pending)
  }
  return pending
}

/** Load the library and build its full-text index, once per kind of reader. */
export async function loadFullText(dm: boolean) {
  const { buildMs, docs } = await builtFor(dm)
  return { buildMs, size: docs.size }
}

/** Ranked entries matching a query, building the index first if it is not built yet. */
export async function searchFullText(
  query: string,
  { dm, type, fuzzy }: FullTextOptions,
  limit = 100,
): Promise<FullTextResult> {
  const { search, docs } = await builtFor(dm)
  const started = performance.now()
  const term = normalize(query.trim())
  const run = (combineWith: 'AND' | 'OR') =>
    search.search(term, {
      fields: dm ? [...FIELDS] : FIELDS.filter((field) => field !== 'gm'),
      boost: { name: 6, filed: 2, summary: 1.5, body: 1, gm: 0.8 },
      combineWith,
      // Search as you type: the words so far, and the last one as a prefix.
      prefix: (word, index, words) => index === words.length - 1 && word.length > 1,
      fuzzy: fuzzy ? (word) => (word.length > 4 ? 0.2 : word.length > 3 ? 1 : false) : false,
      // A whole-word name match beats the same words found in the rules text.
      weights: { fuzzy: 0.45, prefix: 0.6 },
      filter: type ? (result) => result.id.startsWith(type + '/') : undefined,
      boostDocument: (id) => {
        const name = normalize(docs.get(id as string)?.name ?? '')
        return name === term ? 3 : name.startsWith(term) ? 1.6 : 1
      },
    })
  let results: SearchResult[] = run('AND')
  const partial = !results.length && term.includes(' ')
  if (partial) results = run('OR')
  const hits = results.slice(0, limit).flatMap((result) => {
    const doc = docs.get(result.id as string)
    if (!doc) return []
    return [
      {
        type: doc.type,
        slug: doc.slug,
        name: doc.name,
        summary: doc.summary,
        score: result.score,
        matched: Object.entries(result.match).map(([word, fields]) => ({ term: word, fields })),
      },
    ]
  })
  return { hits, total: results.length, partial, ms: performance.now() - started }
}
