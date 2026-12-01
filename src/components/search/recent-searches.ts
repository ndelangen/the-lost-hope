import { useSyncExternalStore } from 'react'

import type { SiteGroupKey, SiteHit } from '#/lib/search/site-search'

/**
 * What this browser searched for and opened lately, for the empty search box. Entries made in DM
 * mode are kept apart, so a DM-only name never shows once DM mode is off.
 */

export type RecentHit = {
  id: string
  group: SiteGroupKey
  name: string
  href: string
  picture?: string
  dm: boolean
}

export type RecentSearches = {
  queries: { text: string; dm: boolean }[]
  opened: RecentHit[]
}

const KEY = 'lost-hope:recent-searches'
const KEPT = { queries: 5, opened: 6 }
const EMPTY: RecentSearches = { queries: [], opened: [] }

const listeners = new Set<() => void>()
let cached: { raw: string | null; value: RecentSearches } = { raw: null, value: EMPTY }

function read(): RecentSearches {
  let raw: string | null = null
  try {
    raw = localStorage.getItem(KEY)
  } catch {
    // Without browser storage there is nothing recent.
  }
  if (raw === cached.raw) return cached.value
  let value = EMPTY
  try {
    const parsed = raw ? (JSON.parse(raw) as Partial<RecentSearches>) : EMPTY
    value = {
      queries: Array.isArray(parsed.queries) ? parsed.queries : [],
      opened: Array.isArray(parsed.opened) ? parsed.opened : [],
    }
  } catch {
    // A list that cannot be read starts over.
  }
  cached = { raw, value }
  return value
}

function write(value: RecentSearches) {
  try {
    localStorage.setItem(KEY, JSON.stringify(value))
  } catch {
    // Search still works when nothing can be remembered.
  }
  for (const listener of listeners) listener()
}

/** Remember a search, and the hit it led to when there was one. */
export function rememberSearch(query: string, dm: boolean, hit?: SiteHit) {
  const { queries, opened } = read()
  const text = query.trim()
  write({
    queries: text
      ? [
          { text, dm },
          ...queries.filter((entry) => entry.text.toLowerCase() !== text.toLowerCase()),
        ].slice(0, KEPT.queries)
      : queries,
    opened: hit
      ? [
          {
            id: hit.id,
            group: hit.group,
            name: hit.name,
            href: hit.href,
            picture: hit.picture,
            dm,
          },
          ...opened.filter(({ id }) => id !== hit.id),
        ].slice(0, KEPT.opened)
      : opened,
  })
}

export function forgetSearches() {
  write(EMPTY)
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  window.addEventListener('storage', listener)
  return () => {
    listeners.delete(listener)
    window.removeEventListener('storage', listener)
  }
}

/** The recent searches and opened hits this viewer may see. */
export function useRecentSearches(dm: boolean): RecentSearches {
  const all = useSyncExternalStore(subscribe, read, () => EMPTY)
  if (dm) return all
  return {
    queries: all.queries.filter((entry) => !entry.dm),
    opened: all.opened.filter((entry) => !entry.dm),
  }
}
