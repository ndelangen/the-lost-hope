import {
  pickTopHit,
  type SiteGroup,
  type SiteGroupResult,
  type SiteHit,
} from '#/lib/search/site-search'

/** A search cut down to what fits a glance: one top hit, a few kinds, a few hits of each. */
export type SearchDigest = {
  /** The hit the search leads with (see `pickTopHit`). */
  top?: SiteHit
  sections: SiteGroupResult[]
  /** Kinds with hits that did not fit, for "See all". */
  more: { group: SiteGroup; total: number }[]
  total: number
}

export const DIGEST_LIMITS = { groups: 6, perGroup: 3, libraryGroups: 2 } as const

/**
 * Picks what the search dropdown shows. Campaign kinds come first, but the library keeps a couple
 * of places, so a creature or spell is never pushed out by loose campaign matches.
 */
export function digestSearch(
  campaign: readonly SiteGroupResult[],
  library: readonly SiteGroupResult[],
  query: string,
  limits: { groups: number; perGroup: number; libraryGroups: number } = DIGEST_LIMITS,
): SearchDigest {
  const top = pickTopHit(campaign, library, query)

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
