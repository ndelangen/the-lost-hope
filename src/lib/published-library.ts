import {
  compareCreatureFacets,
  creatureCr,
  creatureHabitats,
  creatureType,
  type CreatureSort,
} from './library-creature-facets'
import type { monsterPrinting as MonsterPrinting } from './library-monsters'
import {
  libraryTextSearchLoaded as printedTextLoaded,
  libraryCatalogTypes,
  libraryPlayerTypes,
  libraryRecord,
  libraryRecords,
  loadLibrarySearch as loadPrintedText,
  searchWords,
  type LibraryIndexRecord,
  type LibraryType,
} from './published-library-data'
import { libraryTypes } from './published-library-routing'
import { createSearchIndex, normalizeSearchText, rankSearch } from './search/engine'
import { allAbilities } from './stat-block'

export {
  isLibraryType,
  librarySearch,
  libraryTypes,
  type LibraryType,
} from './published-library-routing'
export { loadLibraryDetail, loadLibraryIndex, type SrdVersion } from './published-library-data'

/** Every creature's stat blocks, which a DM search also matches by ability name, once loaded. */
let typedMonsterPrinting: typeof MonsterPrinting | undefined

/** Whether `loadLibrarySearch` has run for this kind of search. */
export function libraryTextSearchLoaded(dm: boolean) {
  return printedTextLoaded(dm) && (!dm || typedMonsterPrinting !== undefined)
}

/**
 * Load what search matches in printed text, and for a DM search the creatures whose ability names
 * it matches; browsing without a query needs neither.
 */
export async function loadLibrarySearch(dm: boolean) {
  await Promise.all([
    loadPrintedText(dm),
    dm && !typedMonsterPrinting
      ? import('./library-monsters').then(({ monsterPrinting }) => {
          typedMonsterPrinting = monsterPrinting
        })
      : undefined,
  ])
}

export function libraryBrowseTypes(dm: boolean) {
  return new Set(dm ? libraryCatalogTypes : libraryPlayerTypes)
}

/** The groups an entry sits in: a creature's challenge rating, any other entry's own groups. */
function groupsOf(record: LibraryIndexRecord) {
  return record.type === 'monsters' ? [creatureCr(record)] : (record.groups ?? [record.group])
}

/** Distinct values in reading order: creature facets by their own order, others A to Z. */
function sortedValues(type: LibraryType, values: Iterable<string>) {
  return [...new Set(values)].toSorted((left, right) =>
    type === 'monsters' ? compareCreatureFacets(left, right) : left.localeCompare(right),
  )
}

export function libraryGroups(dm: boolean, type?: LibraryType) {
  if (!type) return []
  return sortedValues(
    type,
    libraryRecords([type])
      .filter((entry) => dm || !entry.gmOnly)
      .flatMap(groupsOf),
  )
}

/** The creature types and habitats the creature list can be narrowed to. */
function creatureFilterOptions(dm: boolean) {
  const creatures = libraryRecords(['monsters']).filter((entry) => dm || !entry.gmOnly)
  return {
    types: sortedValues('monsters', creatures.map(creatureType)),
    habitats: sortedValues('monsters', creatures.flatMap(creatureHabitats)),
  }
}

/** What narrows a list beyond search: its group, and for creatures their type and habitat. */
export type LibraryFilters = {
  group?: string
  creatureType?: string
  habitat?: string
  /** How creatures are sorted: by challenge rating (the default) or by name. */
  sort?: CreatureSort
}

/** The letter a name files under in an A-to-Z list, or "#" for a name that starts otherwise. */
function initial(name: string) {
  const letter = normalizeSearchText(name).charAt(0)
  return /\p{L}/u.test(letter) ? letter.toUpperCase() : '#'
}

type IndexedEntry = {
  id: string
  name: string
  /** Groups, creature type, printing labels and price: what an entry is filed under. */
  filed: string
  summary: string
  /** Printed text a player may read, and a DM search's typed ability names. */
  body: string
  /** Printed text only the DM sees. */
  gm: string
}

type BrowseIndex = ReturnType<typeof createSearchIndex<IndexedEntry>>

/** Search indexes by the types they hold, the reader, and how much text had loaded. */
const browseIndexes = new Map<string, BrowseIndex>()

const sectionLines = (sections: readonly { title: string; lines: readonly string[] }[] = []) =>
  sections.flatMap(({ title, lines }) => [title, ...lines])

/** The words of a record search matches: printed text once loaded; rules always carry theirs. */
function indexedEntry(record: LibraryIndexRecord, dm: boolean, printedText: boolean): IndexedEntry {
  const { name, summary, group, groups = [group], price } = record
  const filed = [...groups, record.type === 'monsters' ? creatureType(record) : '', price ?? '']
  const body: string[] = []
  const gm: string[] = []
  const printed = printedText ? searchWords.get(record.type + '/' + record.slug) : undefined
  if (printed) {
    body.push(printed.player)
    if (dm) gm.push(printed.gm)
  }
  for (const printing of record.printings) {
    filed.push(printing.label, printing.edition ?? '', printing.variantName ?? '')
    // Rules always carry their text; other entries' text may be loaded on the server only.
    if (!printed && (printedText || record.type === 'rules')) {
      body.push(...sectionLines(printing.player))
      if (dm) gm.push(...sectionLines(printing.gm))
    }
    const typed =
      dm &&
      printing.typed &&
      'monster' in printing.typed &&
      typedMonsterPrinting?.(printing.typed.monster, printing.typed.publication)
    if (typed)
      body.push(
        ...allAbilities(typed.printing.stats).map((ability) => ability.name),
        // Its optional abilities too, such as Summoner and its Summon Demon action.
        ...(typed.printing.stats.options ?? []).flatMap((option) => [
          option.name,
          ...option.abilities.map((ability) => ability.name),
        ]),
      )
  }
  return {
    id: record.type + '/' + record.slug,
    name,
    filed: filed.join(' '),
    summary,
    body: body.join(' '),
    gm: gm.join(' '),
  }
}

/** Which index serves a search: the types it holds, the reader, and how much text had loaded. */
function browseIndexKey(types: readonly LibraryType[], dm: boolean, printedText: boolean) {
  const withText = printedText && printedTextLoaded(dm)
  return [types.join(','), dm, withText, dm && typedMonsterPrinting !== undefined].join('|')
}

function browseEntries(types: readonly LibraryType[], dm: boolean, printedText: boolean) {
  return libraryRecords(types)
    .filter((record) => dm || !record.gmOnly)
    .map((record) => indexedEntry(record, dm, printedText))
}

/** The ranked search over some types' entries, built once for each state of loaded text. */
function browseIndex(types: readonly LibraryType[], dm: boolean, printedText: boolean) {
  const key = browseIndexKey(types, dm, printedText)
  let index = browseIndexes.get(key)
  if (!index) {
    index = createSearchIndex<IndexedEntry>(['name', 'filed', 'summary', 'body', 'gm'])
    index.addAll(browseEntries(types, dm, printedText))
    browseIndexes.set(key, index)
  }
  return index
}

const warming = new Map<string, Promise<void>>()

/**
 * Build a list's search index ahead of the first search, in small steps so the page never
 * freezes: when the list opens, and again once printed text has loaded. Load the list's types
 * with `loadLibraryIndex` first.
 */
export function warmLibraryBrowse(type: LibraryType | undefined, dm: boolean): Promise<void> {
  const types = type ? [type] : [...libraryCatalogTypes]
  const key = browseIndexKey(types, dm, true)
  if (browseIndexes.has(key)) return Promise.resolve()
  let pending = warming.get(key)
  if (!pending) {
    const index = createSearchIndex<IndexedEntry>(['name', 'filed', 'summary', 'body', 'gm'])
    pending = index.addAllAsync(browseEntries(types, dm, true), { chunkSize: 500 }).then(() => {
      if (!browseIndexes.has(key)) browseIndexes.set(key, index)
      warming.delete(key)
    })
    warming.set(key, pending)
  }
  return pending
}

/**
 * Entries matching a search, best match first, or every entry in list order without one.
 * `printedText` also matches words inside printed text, once `loadLibrarySearch` has run; leave
 * it off for a render that must match the server's.
 */
export function browseLibrary(
  dm: boolean,
  query?: string,
  type?: LibraryType,
  { group, creatureType: wantedType, habitat, sort }: LibraryFilters = {},
  printedText = true,
) {
  const types = type ? [type] : [...libraryCatalogTypes]
  const term = query?.trim() ?? ''
  const scores = term
    ? new Map(
        rankSearch(browseIndex(types, dm, printedText), term, {
          boost: { name: 6, filed: 2, summary: 1.5, body: 1, ...(dm && { gm: 0.8 }) },
          nameOf: (id) => {
            const [kind = '', slug = ''] = id.split('/')
            return libraryRecord(kind as LibraryType, slug)?.name
          },
        }).results.map(({ id, score, terms }) => [id as string, { score, terms }]),
      )
    : undefined
  const entries = libraryRecords(types).flatMap((record) => {
    if (!dm && record.gmOnly) return []
    const match = scores?.get(record.type + '/' + record.slug)
    if (scores && match === undefined) return []
    const { name, slug, summary, group: printedGroup, price, art } = record
    const listedIn = groupsOf(record)
    if (group && !listedIn.includes(group)) return []
    if (wantedType && record.type === 'monsters' && creatureType(record) !== wantedType) return []
    if (habitat && !creatureHabitats(record).includes(habitat)) return []
    return [
      {
        name,
        slug,
        summary,
        // Creatures listed by name file under their initial instead of their challenge rating.
        group:
          record.type === 'monsters' && sort === 'name'
            ? initial(name)
            : (listedIn[0] ?? printedGroup),
        type: record.type,
        price,
        // Bulk painting put some pictures on a later printing (often the older book's).
        art: art?.[0] ?? record.printings.find((printing) => printing.art?.length)?.art?.[0],
        score: match?.score ?? 0,
        /** The indexed words a search matched, for `highlightRanges`. */
        terms: match?.terms ?? [],
      },
    ]
  })
  return scores
    ? entries.toSorted(
        (left, right) => right.score - left.score || left.name.localeCompare(right.name),
      )
    : entries.toSorted(
        (left, right) =>
          (type === 'monsters'
            ? sort === 'name'
              ? 0
              : compareCreatureFacets(left.group, right.group, sort === 'cr-desc')
            : type
              ? left.group.localeCompare(right.group)
              : 0) || left.name.localeCompare(right.name),
      )
}

/** An entry as its page shows it; load its type with `loadLibraryDetail` first. */
export function getLibraryEntry(type: LibraryType, slug: string, dm: boolean, version?: string) {
  const record = libraryRecord(type, slug)
  if (!record || (!dm && record.gmOnly)) return undefined
  const { name, group, groups = [group], summary, printings, art, price, rating } = record
  // The page opens on the first printing with rules to read: a shop's own stock entry often
  // comes first and has none.
  const opening =
    printings.find(
      (printing) => printing.typed || printing.player?.length || printing.gm?.length,
    ) ?? printings[0]
  const selected = version ? printings.find(({ id }) => id === version) : opening
  if (!selected) return undefined
  const defaultArt = art ?? []
  const printingArt = selected.art ?? []
  const [primary, alternates] =
    selected === opening ? [defaultArt, printingArt] : [printingArt, defaultArt]
  // Then every other printing's pictures, so an entry whose art sits on a printing the page
  // does not open on still shows it.
  const artwork = [
    ...primary,
    ...alternates,
    ...printings.flatMap((printing) => (printing === selected ? [] : (printing.art ?? []))),
  ].filter((image, index, all) => all.findIndex(({ file }) => file === image.file) === index)
  const glossary =
    selected.edition === '2014 fifth edition' ||
    selected.edition === '2014 fifth edition compatible'
      ? 'srd-5-1'
      : selected.edition === '2024 fifth edition'
        ? 'srd-5-2-1'
        : selected.id
  return {
    name,
    group,
    groups,
    summary,
    art: artwork,
    price,
    rating: dm ? rating : undefined,
    gmOnly: record.gmOnly === true,
    printings: printings.map(({ id, label, variantName }) => ({
      id,
      label: variantName ? label + ' · ' + variantName : label,
    })),
    selected: {
      id: selected.id,
      label: selected.label,
      edition: selected.edition,
      variantName: selected.variantName,
      source: selected.source,
      artReference: selected.artReference,
      status: dm ? selected.status : undefined,
      glossary,
      typed: selected.typed,
      publication: selected.publication ?? selected.typed?.publication,
    },
    sections: [...(selected.player ?? []), ...(dm ? (selected.gm ?? []) : [])],
    abilityDisplay: dm ? selected.abilityDisplay : undefined,
  }
}

/** How many more library results the browse page shows each time the reader nears the end. */
const RESULTS_PER_PAGE = 36

export type LibraryBrowseEntry = ReturnType<typeof browseLibrary>[number]

export type LibraryBrowseQuery = LibraryFilters & {
  dm: boolean
  q?: string
  type?: LibraryType
  page?: number
}

/**
 * The library results the browse page shows, grouped under headings: the first `page` pages of
 * them, since the page grows as the reader scrolls. Load the types it reads first: `type`, or
 * every type when it is unset. `printedText` widens a search to printed text once
 * `loadLibrarySearch` has run.
 */
export function libraryBrowseView(
  { dm, q, type, page, ...filters }: LibraryBrowseQuery,
  printedText: boolean,
) {
  const { group } = filters
  const entries = browseLibrary(dm, q, type, filters, printedText)
  const pageCount = Math.max(1, Math.ceil(entries.length / RESULTS_PER_PAGE))
  // Until printed-text matches load, the list is partial: keep the requested page and hold the
  // count back rather than show a number that is about to change.
  const pending = Boolean(q) && !printedText
  const currentPage = pending ? (page ?? 1) : Math.min(page ?? 1, pageCount)
  const sections: { label: string; entries: LibraryBrowseEntry[] }[] = []
  for (const entry of entries.slice(0, currentPage * RESULTS_PER_PAGE)) {
    // A search lists one type's matches best first, rather than scattered under its groups.
    const label = !type ? libraryTypes[entry.type] : q ? 'Best matches' : (group ?? entry.group)
    const section = sections.find((candidate) => candidate.label === label)
    if (section) section.entries.push(entry)
    else sections.push({ label, entries: [entry] })
  }
  return {
    sections,
    total: entries.length,
    pageCount,
    currentPage,
    pending,
    groups: libraryGroups(dm, type),
    creatureFilters: type === 'monsters' ? creatureFilterOptions(dm) : undefined,
  }
}

export type LibraryBrowseView = ReturnType<typeof libraryBrowseView>
