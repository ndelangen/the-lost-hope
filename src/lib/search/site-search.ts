import type MiniSearch from 'minisearch'

import { COLLECTION_LABELS, COLLECTIONS, allEntities, entityHref, resolveRef } from '#/lib/campaign'
import type { EntityKind } from '#/lib/campaign'
import { libraryTypes, type LibraryType } from '#/lib/published-library-routing'

import { createSearchIndex, highlightRanges, rankSearch, type MatchRanges } from './engine'
import { recordText } from './record-text'

/**
 * The site-wide search: campaign records first, then the published library, ranked and
 * typo-tolerant. In DM mode it also finds DM-only records, fields, scenes and arcs.
 */

export type SiteGroupKey = EntityKind | 'scene' | 'arc' | `library:${LibraryType | 'spells'}`

export type SiteGroup = {
  key: SiteGroupKey
  label: string
  /** One of its entries, for the pill beside a hit: "NPC", "Spell". */
  noun: string
  /** Campaign records rank above the library, whatever their scores. */
  source: 'campaign' | 'library'
  /** The campaign kind, for its coloured pill. */
  kind?: EntityKind
}

export type SiteDoc = {
  id: string
  group: SiteGroupKey
  name: string
  /** A short line under the name, such as a spell's level. */
  detail?: string
  href: string
  /** A DM-only record the party has not met yet. */
  unmet?: boolean
  body: string
}

export type SiteHit = Omit<SiteDoc, 'body'> & {
  score: number
  /** Where the search matched the name and the detail line, for highlighting. */
  matched: { name: MatchRanges; detail: MatchRanges }
}

export type SiteGroupResult = { group: SiteGroup; hits: SiteHit[]; total: number }

export type SiteResult = { groups: SiteGroupResult[]; total: number; partial: boolean }

const LIBRARY_LABELS: Record<LibraryType | 'spells', string> = { ...libraryTypes, spells: 'Spells' }

const LIBRARY_NOUNS: Record<LibraryType | 'spells', string> = {
  monsters: 'Creature',
  items: 'Magic item',
  species: 'Species',
  npcs: 'Stock NPC',
  rules: 'Rule',
  ideas: 'Encounter idea',
  spells: 'Spell',
}

export function siteGroup(key: SiteGroupKey): SiteGroup {
  if (key === 'scene') return { key, label: 'Scenes', noun: 'Scene', source: 'campaign' }
  if (key === 'arc') return { key, label: 'Arcs', noun: 'Arc', source: 'campaign' }
  if (key.startsWith('library:')) {
    const type = key.slice('library:'.length) as LibraryType | 'spells'
    return {
      key,
      label: `Library: ${LIBRARY_LABELS[type]}`,
      noun: LIBRARY_NOUNS[type],
      source: 'library',
    }
  }
  const kind = key as EntityKind
  const label = COLLECTION_LABELS[kind]
  return { key, label, noun: label.replace(/s$/u, ''), source: 'campaign', kind }
}

type Source = { index: MiniSearch<SiteDoc>; docs: Map<string, SiteDoc> }

function buildSource(docs: readonly SiteDoc[]): Source {
  const index = createSearchIndex<SiteDoc>(['name', 'detail', 'body'])
  index.addAll(docs)
  return { index, docs: new Map(docs.map((doc) => [doc.id, doc])) }
}

/** Every campaign record a player may see, with the names of what it points at. */
function playerCampaignDocs(): SiteDoc[] {
  return COLLECTIONS.flatMap((kind) =>
    allEntities(kind).map((entity) => ({
      id: `${kind}/${entity.slug}`,
      group: kind,
      name: entity.data.name,
      href: entityHref(kind, entity.slug),
      body: recordText(entity.data, (ref) => resolveRef(ref)?.data.name, new Set(['name'])),
    })),
  )
}

let player: Source | undefined
let dm: Promise<Source> | undefined
let libraryRows: Promise<(typeof import('virtual:library-names'))['default']> | undefined
const librarySources = new Map<boolean, Source>()

/** The campaign records search reads: what players see, or in DM mode the whole source. */
async function campaignSource(dmMode: boolean): Promise<Source> {
  if (!dmMode) return (player ??= buildSource(playerCampaignDocs()))
  dm ??= import('./dm-search-docs').then(({ dmCampaignDocs }) => buildSource(dmCampaignDocs()))
  return dm
}

async function librarySource(dmMode: boolean): Promise<Source> {
  libraryRows ??= import('virtual:library-names').then(({ default: rows }) => rows)
  const rows = await libraryRows
  let source = librarySources.get(dmMode)
  if (!source) {
    source = buildSource(
      rows.flatMap(([type, slug, name, summary, gmOnly]) =>
        gmOnly && !dmMode
          ? []
          : [
              {
                id: `${type}/${slug}`,
                group: `library:${type}` as SiteGroupKey,
                name,
                detail: summary,
                href: `/library/${type}/${slug}${dmMode ? '?dm=true' : ''}`,
                body: '',
              },
            ],
      ),
    )
    librarySources.set(dmMode, source)
  }
  return source
}

/** Start loading what search needs, such as when someone focuses a search box. */
export function warmSiteSearch(dmMode: boolean) {
  void campaignSource(dmMode)
  void librarySource(dmMode)
}

export type SiteSearchOptions = {
  dm: boolean
  fuzzy?: boolean
  /** Only these groups. */
  groups?: ReadonlySet<SiteGroupKey>
  /** Hits kept in each group. */
  perGroup?: number
}

function rankIn(source: Source, query: string, options: SiteSearchOptions) {
  const { results, partial } = rankSearch(source.index, query, {
    boost: { name: 6, detail: 1.5, body: 1 },
    fuzzy: options.fuzzy,
    filter: options.groups ? (id) => options.groups!.has(source.docs.get(id)!.group) : undefined,
    nameOf: (id) => source.docs.get(id)?.name,
    anyWord: true,
  })
  const grouped = new Map<SiteGroupKey, SiteHit[]>()
  for (const result of results) {
    const doc = source.docs.get(result.id as string)
    if (!doc) continue
    const { body: _, ...hit } = doc
    const hits = grouped.get(doc.group) ?? []
    hits.push({
      ...hit,
      score: result.score,
      matched: {
        name: highlightRanges(doc.name, result.terms),
        detail: doc.detail ? highlightRanges(doc.detail, result.terms) : [],
      },
    })
    grouped.set(doc.group, hits)
  }
  // Groups keep the order of their best hit.
  const groups = [...grouped].map(([key, hits]) => ({
    group: siteGroup(key),
    hits: options.perGroup ? hits.slice(0, options.perGroup) : hits,
    total: hits.length,
  }))
  return { groups, total: results.length, partial }
}

/** Campaign records matching a query, grouped by kind. */
export async function searchCampaign(query: string, options: SiteSearchOptions) {
  return rankIn(await campaignSource(options.dm), query, options)
}

/** Library entries matching a query by name or summary, grouped by type. */
export async function searchLibraryNames(query: string, options: SiteSearchOptions) {
  return rankIn(await librarySource(options.dm), query, options)
}

/** Both, campaign first. */
export async function searchSite(query: string, options: SiteSearchOptions): Promise<SiteResult> {
  const [campaign, library] = await Promise.all([
    searchCampaign(query, options),
    searchLibraryNames(query, options),
  ])
  return {
    groups: [...campaign.groups, ...library.groups],
    total: campaign.total + library.total,
    partial: campaign.partial || library.partial,
  }
}
