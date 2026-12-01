import { normalizeSearchText } from '#/lib/search/engine'
import type { SiteGroup, SiteGroupResult, SiteHit } from '#/lib/search/site-search'

/** A search cut down to what fits a glance: one top hit, a few kinds, a few hits of each. */
export type SearchDigest = {
  /** The hit most likely meant. */
  top?: SiteHit
  sections: SiteGroupResult[]
  /** Kinds with hits that did not fit, for "See all". */
  more: { group: SiteGroup; total: number }[]
  total: number
}

export const DIGEST_LIMITS = { groups: 6, perGroup: 3, libraryGroups: 2 } as const

const named = (hit: SiteHit) => normalizeSearchText(hit.name)
const firsts = (groups: readonly SiteGroupResult[]) =>
  groups.flatMap(({ hits }) => hits.slice(0, 1))

/**
 * The hit a search most likely means. A campaign record named as typed, or starting that way,
 * comes first; then a library entry named exactly as typed ("beholder"), so loose campaign
 * mentions do not bury it; then the best hit there is.
 */
function topHit(
  term: string,
  campaign: readonly SiteGroupResult[],
  library: readonly SiteGroupResult[],
): SiteHit | undefined {
  const best = campaign[0]?.hits[0]
  // Of the names starting as typed, the shortest is the closest: "Light 13th Marshal" before
  // "Light's Unidentified Drops".
  const starting = firsts(campaign).filter((hit) => named(hit).startsWith(term))
  return (
    firsts(campaign).find((hit) => named(hit) === term) ??
    starting.toSorted((a, b) => a.name.length - b.name.length)[0] ??
    firsts(library).find((hit) => named(hit) === term) ??
    best ??
    library[0]?.hits[0]
  )
}

/**
 * Picks what the search dropdown shows. Campaign kinds come first, but the library keeps a couple
 * of places, so a creature or spell is never pushed out by loose campaign matches.
 */
export function digestSearch(
  query: string,
  campaign: readonly SiteGroupResult[],
  library: readonly SiteGroupResult[],
  limits: { groups: number; perGroup: number; libraryGroups: number } = DIGEST_LIMITS,
): SearchDigest {
  const term = normalizeSearchText(query.trim())
  const top = topHit(term, campaign, library)

  const libraryKept = Math.min(library.length, limits.libraryGroups)
  const campaignShown = campaign.slice(0, Math.max(limits.groups - libraryKept, 0))
  const libraryShown = library.slice(0, limits.groups - campaignShown.length)
  const shown = [...campaignShown, ...libraryShown]

  const sections = shown
    .map(({ group, hits, total }) => ({
      group,
      hits: hits.filter(({ id }) => id !== top?.id).slice(0, limits.perGroup),
      total,
    }))
    .filter(({ hits }) => hits.length)
  const more = [...campaign, ...library]
    .filter((result) => !shown.includes(result))
    .map(({ group, total }) => ({ group, total }))
  const total = [...campaign, ...library].reduce((sum, { total: count }) => sum + count, 0)
  return { top, sections, more, total }
}
