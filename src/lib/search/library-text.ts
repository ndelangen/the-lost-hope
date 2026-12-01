import type MiniSearch from 'minisearch'

import {
  libraryCatalogTypes,
  libraryPlayerTypes,
  libraryRecords,
  loadLibraryIndex,
  loadLibrarySearch,
  searchWords,
} from '#/lib/published-library-data'

import { createSearchIndex, highlightRanges, rankSearch } from './engine'
import { siteGroup, type SiteGroupKey, type SiteGroupResult, type SiteHit } from './site-search'

/**
 * The library searched through its printed text as well as names and summaries: what "See all
 * results" and the library pages use. It builds in the browser from the browsing index and the
 * printed-text words, which load once, the first time someone searches this deep.
 */

type Doc = {
  id: string
  group: SiteGroupKey
  name: string
  summary: string
  /** Groups and printing labels: what an entry is filed under. */
  filed: string
  /** Printed text a player may read. */
  body: string
  /** Printed text only the DM sees. */
  gm: string
  href: string
}

type Built = { index: MiniSearch<Doc>; docs: Map<string, Doc> }

const built = new Map<boolean, Promise<Built>>()

const sectionsText = (sections: readonly { title: string; lines: readonly string[] }[] = []) =>
  sections.flatMap(({ title, lines }) => [title, ...lines]).join(' ')

async function build(dm: boolean): Promise<Built> {
  const types = dm ? libraryCatalogTypes : libraryPlayerTypes
  const [, , { default: names }, { default: spellWords }] = await Promise.all([
    loadLibraryIndex(types),
    loadLibrarySearch(),
    import('virtual:library-names'),
    import('virtual:library-spell-words'),
  ])
  const query = dm ? '?dm=true' : ''
  const docs = new Map<string, Doc>()
  for (const record of libraryRecords(types)) {
    if (!dm && record.gmOnly) continue
    const id = `${record.type}/${record.slug}`
    const printed = searchWords.get(id)
    docs.set(id, {
      id,
      group: `library:${record.type}`,
      name: record.name,
      summary: record.summary,
      filed: [
        ...(record.groups ?? [record.group]),
        ...record.printings.flatMap(({ label, variantName }) => [label, variantName ?? '']),
      ].join(' '),
      // Rules carry their text in the index; every other type's comes from the search words.
      body: printed?.player ?? record.printings.map(({ player }) => sectionsText(player)).join(' '),
      gm: dm ? (printed?.gm ?? record.printings.map(({ gm }) => sectionsText(gm)).join(' ')) : '',
      href: `/library/${record.type}/${record.slug}${query}`,
    })
  }
  const spellText = new Map(spellWords)
  for (const [type, key, name, summary] of names) {
    if (type !== 'spells') continue
    docs.set(`spells/${key}`, {
      id: `spells/${key}`,
      group: 'library:spells',
      name,
      summary,
      filed: '',
      body: spellText.get(key) ?? '',
      gm: '',
      href: `/library/spells/${key}${query}`,
    })
  }
  const index = createSearchIndex<Doc>(['name', 'filed', 'summary', 'body', 'gm'])
  // In chunks, so the page stays responsive while some fourteen thousand entries go in.
  await index.addAllAsync([...docs.values()], { chunkSize: 500 })
  return { index, docs }
}

function builtFor(dm: boolean) {
  let pending = built.get(dm)
  if (!pending) {
    pending = build(dm)
    built.set(dm, pending)
  }
  return pending
}

export type LibraryTextOptions = {
  dm: boolean
  fuzzy?: boolean
  /** Only these groups, such as `library:monsters`. */
  groups?: ReadonlySet<SiteGroupKey>
}

/** Library entries matching a query anywhere in their text, best first, grouped by type. */
export async function searchLibraryText(query: string, options: LibraryTextOptions) {
  const { index, docs } = await builtFor(options.dm)
  const { results, partial } = rankSearch(index, query, {
    boost: { name: 6, filed: 2, summary: 1.5, body: 1, ...(options.dm && { gm: 0.8 }) },
    fuzzy: options.fuzzy,
    filter: options.groups ? (id) => options.groups!.has(docs.get(id)!.group) : undefined,
    nameOf: (id) => docs.get(id)?.name,
    anyWord: true,
  })
  const grouped = new Map<SiteGroupKey, SiteHit[]>()
  for (const result of results) {
    const doc = docs.get(result.id as string)
    if (!doc) continue
    const hits = grouped.get(doc.group) ?? []
    hits.push({
      id: doc.id,
      group: doc.group,
      name: doc.name,
      detail: doc.summary,
      href: doc.href,
      score: result.score,
      matched: {
        name: highlightRanges(doc.name, result.terms),
        detail: highlightRanges(doc.summary, result.terms),
      },
    })
    grouped.set(doc.group, hits)
  }
  const groups: SiteGroupResult[] = [...grouped].map(([key, hits]) => ({
    group: siteGroup(key),
    hits,
    total: hits.length,
  }))
  return { groups, total: results.length, partial }
}
