import type { Content } from '#/definitions/content'
import type { EntityRef } from '#/definitions/kind'

import { itemId } from '../../convex/model'
import type { LogLine } from './bag-log'
import {
  allEntities,
  entityRefForSlug,
  reverseLinks,
  sessionNumber,
  sessionSlugForEvent,
  campaignEvents,
} from './campaign'
import type { Holder } from './dm-bags'

/**
 * The campaign items the party has come across in play, whether anyone still has them: where each
 * one first and last turned up, and who has it in the records.
 */

export type ItemStory = {
  /** The item's id in a bag, `item:jaded_amulet`. */
  id: string
  slug: string
  name: string
  avatar?: string
  icon: string
  notes?: Content
  /** The NPC, group or vehicle the records say has it. */
  holder?: EntityRef
  first: StoryMoment
  last: StoryMoment
}

export type StoryMoment = { event: string; session: number }

/** Every campaign item a played event names, by name. */
export function itemStories(): ItemStory[] {
  const order = new Map(campaignEvents().map((event, index) => [event.slug, index]))
  return allEntities('item')
    .flatMap(({ slug, data }) => {
      const ref = entityRefForSlug('item', slug)
      const moments = reverseLinks('item', slug)
        .flatMap(({ entity }) => {
          if (entity.kind !== 'event') return []
          const session = sessionNumber(sessionSlugForEvent(entity.slug) ?? '')
          return session === undefined ? [] : [{ event: entity.slug, session }]
        })
        .toSorted((a, b) => (order.get(a.event) ?? 0) - (order.get(b.event) ?? 0))
      const first = moments[0]
      const last = moments.at(-1)
      if (!ref || !first || !last) return []
      const holder = data.carriedBy ?? data.currentOwner
      return [
        {
          id: `item:${ref.key}`,
          slug,
          name: data.name,
          ...(data.avatar ? { avatar: data.avatar } : {}),
          icon: data.icon,
          ...(data.notes ? { notes: data.notes } : {}),
          ...(holder ? { holder } : {}),
          first,
          last,
        },
      ]
    })
    .toSorted((a, b) => a.name.localeCompare(b.name))
}

/** Who has each item now, by its id: each PC with how many. */
export function holdersById(bags: readonly Holder[]) {
  const holders = new Map<string, { owner: string; name: string; count: number }[]>()
  for (const { owner, short: name, inventory } of bags)
    for (const entry of inventory) {
      const id = itemId(entry.item)
      const known = holders.get(id) ?? []
      const mine = known.find((holder) => holder.owner === owner)
      if (mine) mine.count += entry.count
      else holders.set(id, [...known, { owner, name, count: entry.count }])
    }
  return holders
}

/** Ordinary items the log saw in a bag that nobody has now, by id, newest first. */
export function goneFromLog(
  lines: readonly LogLine[],
  held: { has: (item: string) => boolean },
  told: { has: (item: string) => boolean },
): string[] {
  const seen = new Set(lines.flatMap((line) => line.items.map((step) => itemId(step.item))))
  return [...seen].filter((item) => !held.has(item) && !told.has(item))
}
