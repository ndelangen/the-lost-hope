import type { EntityRef } from '#/definitions/kind'

/** The few fields of a location record that its place in the hierarchy depends on. */
export type HierarchyRecord = {
  name: string
  slug: string
  aliases?: readonly string[]
  icon?: string
  parent?: EntityRef
}

/** A place a location could be moved into, with where that place itself sits. */
export type ParentOption = {
  key: string
  slug: string
  name: string
  icon?: string
  /** The places holding this option, outermost first, without the option itself. */
  path: readonly string[]
  /** Lower-cased name, aliases and path, for matching what the DM types. */
  haystack: string
}

const parentKeyOf = (record: HierarchyRecord | undefined) =>
  record?.parent?.ref === 'location' ? record.parent.key : undefined

/** The keys of the places holding a location, outermost first, without the location itself. */
export function ancestorKeys(
  key: string,
  registry: Readonly<Record<string, HierarchyRecord | undefined>>,
): string[] {
  const keys: string[] = []
  const seen = new Set([key])
  for (let parent = parentKeyOf(registry[key]); parent; parent = parentKeyOf(registry[parent])) {
    if (seen.has(parent) || !registry[parent]) break
    seen.add(parent)
    keys.unshift(parent)
  }
  return keys
}

/**
 * Every place a location could move into, each with its own path: never the location itself or a
 * place inside it, since that would make the location hold itself. Sorted by path, so places that
 * sit together in the world sit together in the list.
 */
export function parentOptions(
  key: string,
  registry: Readonly<Record<string, HierarchyRecord | undefined>>,
): ParentOption[] {
  const options: (ParentOption & { sortKey: string })[] = []
  for (const [candidate, record] of Object.entries(registry)) {
    if (!record) continue
    const ancestors = ancestorKeys(candidate, registry)
    if (candidate === key || ancestors.includes(key)) continue
    const path = ancestors.map((ancestor) => registry[ancestor]!.name)
    options.push({
      key: candidate,
      slug: record.slug,
      name: record.name,
      icon: record.icon,
      path,
      haystack: [record.name, ...(record.aliases ?? []), ...path].join(' ').toLowerCase(),
      sortKey: [...path, record.name].join('\u0000').toLowerCase(),
    })
  }
  return options
    .toSorted((a, b) => a.sortKey.localeCompare(b.sortKey))
    .map(({ sortKey: _, ...option }) => option)
}

/**
 * The options matching what the DM typed: every word must appear in the name, an alias or the
 * path. Places whose own name starts with the query come first, then names containing it, then
 * places matched only through where they are. An empty query keeps every option.
 */
export function filterParentOptions(
  options: readonly ParentOption[],
  query: string,
): ParentOption[] {
  const words = query.toLowerCase().split(/\s+/u).filter(Boolean)
  if (words.length === 0) return [...options]
  const phrase = words.join(' ')
  const rank = (option: ParentOption) => {
    const name = option.name.toLowerCase()
    if (name.startsWith(phrase)) return 0
    if (name.includes(phrase)) return 1
    return 2
  }
  return options
    .filter((option) => words.every((word) => option.haystack.includes(word)))
    .map((option, index) => ({ option, index, rank: rank(option) }))
    .toSorted((a, b) => a.rank - b.rank || a.index - b.index)
    .map(({ option }) => option)
}
