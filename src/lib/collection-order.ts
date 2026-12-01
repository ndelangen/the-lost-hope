import { campaignEvents, compareEntityNames, resolveRef, type EntityKind } from '#/lib/campaign'
import { collectReferences } from '#/lib/campaign-read-model'
import {
  entityCollectionItems,
  type EntityCardItem,
  type EntityCollectionKind,
} from '#/lib/entity-page-data'
import { eventProse } from '#/lib/foretold'

/** How a campaign list is ordered: by first mention in the story, or by name. */
export const COLLECTION_ORDERS = {
  appearance: 'First appearance',
  name: 'Name, A to Z',
} as const

export type CollectionOrder = keyof typeof COLLECTION_ORDERS

/** Characters read best in story order; other lists start alphabetical. */
export function defaultCollectionOrder(kind: EntityCollectionKind): CollectionOrder {
  return kind === 'npc' || kind === 'beast' ? 'appearance' : 'name'
}

/** Where the browser keeps the visitor's chosen order for a list between visits. */
export function collectionOrderStorageKey(kind: EntityCollectionKind) {
  return `dag:${kind}s:sort`
}

export function parseCollectionOrder(
  value: string | null,
  fallback: CollectionOrder,
): CollectionOrder {
  return value === 'appearance' || value === 'name' ? value : fallback
}

type AppearanceEvent = {
  day: number
  /** The records of the list's kind the event mentions. */
  slugs: readonly string[]
}

/** Event order breaks ties within a day; names break ties within the same event. */
export function orderCollectionItems(
  items: readonly EntityCardItem[],
  events: readonly AppearanceEvent[],
  order: CollectionOrder,
): EntityCardItem[] {
  const appearances = new Map<string, { day: number; position: number }>()
  events
    .toSorted((a, b) => a.day - b.day)
    .forEach((event, position) => {
      for (const slug of event.slugs) {
        if (!appearances.has(slug)) appearances.set(slug, { day: event.day, position })
      }
    })

  return items
    .toSorted((a, b) => {
      if (order === 'appearance') {
        const first = appearances.get(a.slug)
        const second = appearances.get(b.slug)
        if (!first && second) return 1
        if (first && !second) return -1
        if (first && second && first.position !== second.position) {
          return first.position - second.position
        }
      }
      return compareEntityNames(a.name, b.name)
    })
    .map((item) => {
      const first = appearances.get(item.slug)
      return {
        ...item,
        meta: first ? `First recorded: Day ${first.day}` : 'No recorded appearance',
      }
    })
}

/** A campaign list's cards in the chosen order, each with the day it first came up. */
export function collectionItems(kind: EntityCollectionKind, order: CollectionOrder) {
  const events = campaignEvents().map((event) => ({
    day: event.data.day,
    slugs: collectReferences(eventProse(event.data)).flatMap((ref) => {
      if (ref.ref !== (kind satisfies EntityKind)) return []
      const entity = resolveRef(ref)
      return entity?.kind === kind ? [entity.slug] : []
    }),
  }))
  return orderCollectionItems(entityCollectionItems(kind), events, order)
}
