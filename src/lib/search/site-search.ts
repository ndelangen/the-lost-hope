import type MiniSearch from 'minisearch'

import { DEFAULT_AVATAR } from '#/definitions/media'
import {
  COLLECTION_LABELS,
  COLLECTIONS,
  allEntities,
  entityHref,
  entityTeaser,
  resolveRef,
  reverseLinks,
  sessionDays,
} from '#/lib/campaign'
import type { Entity, EntityKind } from '#/lib/campaign'
import { libraryTypes, type LibraryType } from '#/lib/published-library-routing'

import {
  createSearchIndex,
  highlightRanges,
  normalizeSearchText,
  rankSearch,
  type MatchRanges,
} from './engine'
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
  /** How much it matters in the story: records many others point at rank higher. */
  weight?: number
  group: SiteGroupKey
  name: string
  /** A short line under the name: a record's teaser, a spell's level and book. */
  detail?: string
  /** A square picture of it, when it has its own (not the placeholder). */
  picture?: string
  /** When it happened, for events and sessions: "Day 12". */
  when?: string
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

/** A record many others point at is central to the story: Light outranks what is named after her. */
export function storyWeight(backlinks: number) {
  return 1 + 0.2 * Math.log1p(backlinks)
}

/** A record's own square picture, leaving out the placeholder every character starts with. */
export function ownPicture(data: object): string | undefined {
  const avatar = 'avatar' in data && typeof data.avatar === 'string' ? data.avatar : undefined
  return avatar && avatar !== DEFAULT_AVATAR ? avatar : undefined
}

/** When an event or session happened, as the timeline says it. */
function whenOf(entity: Entity): string | undefined {
  if (entity.kind === 'event') return `Day ${entity.data.day}`
  if (entity.kind !== 'session') return undefined
  const days = sessionDays(entity.data).map(({ day }) => day)
  if (!days.length) return undefined
  const [first, last] = [Math.min(...days), Math.max(...days)]
  return first === last ? `Day ${first}` : `Days ${first}–${last}`
}

/** Every campaign record a player may see, with the names of what it points at. */
function playerCampaignDocs(): SiteDoc[] {
  return COLLECTIONS.flatMap((kind) =>
    allEntities(kind).map((entity) => ({
      id: `${kind}/${entity.slug}`,
      group: kind,
      name: entity.data.name,
      detail: entityTeaser(entity) || undefined,
      picture: ownPicture(entity.data),
      when: whenOf(entity),
      href: entityHref(kind, entity.slug),
      weight: storyWeight(reverseLinks(kind, entity.slug).length),
      body: recordText(entity.data, (ref) => resolveRef(ref)?.data.name, new Set(['name'])),
    })),
  )
}

let player: Source | undefined
let dm: Promise<Source> | undefined
let libraryRows: Promise<(typeof import('virtual:library-names'))['default']> | undefined
const librarySources = new Map<boolean, Promise<Source>>()

/** The campaign records search reads: what players see, or in DM mode the whole source. */
async function campaignSource(dmMode: boolean): Promise<Source> {
  if (!dmMode) return (player ??= buildSource(playerCampaignDocs()))
  dm ??= import('./dm-search-docs').then(({ dmCampaignDocs }) => buildSource(dmCampaignDocs()))
  return dm
}

/** The library's names index, built in small steps so the first search never freezes the page. */
function librarySource(dmMode: boolean): Promise<Source> {
  let source = librarySources.get(dmMode)
  if (!source) {
    libraryRows ??= import('virtual:library-names').then(({ default: rows }) => rows)
    source = libraryRows.then(async (rows) => {
      const docs = rows.flatMap(([type, slug, name, summary, gmOnly]): SiteDoc[] =>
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
      )
      const index = createSearchIndex<SiteDoc>(['name', 'detail', 'body'])
      await index.addAllAsync(docs, { chunkSize: 1000 })
      return { index, docs: new Map(docs.map((doc) => [doc.id, doc])) }
    })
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
    weightOf: (id) => source.docs.get(id)?.weight ?? 1,
    anyWord: true,
  })
  const grouped = new Map<SiteGroupKey, SiteHit[]>()
  for (const result of results) {
    const doc = source.docs.get(result.id as string)
    if (!doc) continue
    const { body: _, weight: __, ...hit } = doc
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

/**
 * The one hit a search leads with. A campaign record whose name starts with the words wins, even
 * over an exact library name (the DM's choice). Failing that, a library entry whose name starts
 * with them beats a campaign record that only mentions them ("beholder" leads with the Beholder,
 * not an event about one). Otherwise the best campaign hit, then the best library hit.
 */
export function pickTopHit(
  campaign: readonly SiteGroupResult[],
  library: readonly SiteGroupResult[],
  query: string,
): SiteHit | undefined {
  const term = normalizeSearchText(query.trim())
  const best = (groups: readonly SiteGroupResult[]) =>
    groups
      .flatMap(({ hits }) => hits)
      .reduce<SiteHit | undefined>(
        (top, hit) => (!top || hit.score > top.score ? hit : top),
        undefined,
      )
  const named = (hit: SiteHit | undefined) =>
    hit !== undefined && term !== '' && normalizeSearchText(hit.name).startsWith(term)
  const fromCampaign = best(campaign)
  const fromLibrary = best(library)
  if (named(fromCampaign)) return fromCampaign
  if (named(fromLibrary)) return fromLibrary
  return fromCampaign ?? fromLibrary
}
