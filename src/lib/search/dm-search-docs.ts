import {
  COLLECTIONS,
  entityHref,
  entityTeaser,
  getEntity,
  reverseLinks,
  type EntityKind,
} from '#/lib/campaign'
import { SOURCE_REGISTRIES } from '#/lib/campaign-registries'
import { arcs, resolveSourceRef, scenes } from '#/lib/dm-campaign'

import { recordText } from './record-text'
import { ownPicture, storyWeight, type SiteDoc } from './site-search'

/** The DM pages of records the party has not met yet; other unmet kinds have none. */
const UNMET_PAGES: Partial<Record<EntityKind, string>> = {
  npc: '/dm/npcs/',
  item: '/dm/items/',
  location: '/dm/locations/',
  game: '/dm/games/',
}

const nameOf = (ref: Parameters<typeof resolveSourceRef>[0]) => {
  if ((ref.ref as string) === 'scene') return scenes[ref.key]?.name
  return resolveSourceRef(ref)?.name
}

/**
 * Every campaign record with its DM-only fields, and the scenes and arcs. A record the party has
 * met opens its player page (DM mode shows the DM fields there); an unmet one opens its DM page.
 */
export function dmCampaignDocs(): SiteDoc[] {
  const records = COLLECTIONS.flatMap((kind) =>
    Object.values(
      SOURCE_REGISTRIES[kind] as Record<string, { slug: string; name: string }>,
    ).flatMap((record): SiteDoc[] => {
      const entity = getEntity(kind, record.slug)
      const met = entity !== undefined
      const page = met ? entityHref(kind, record.slug) : UNMET_PAGES[kind]
      if (!page) return []
      return [
        {
          id: `${kind}/${record.slug}`,
          group: kind,
          name: record.name,
          // A met record's teaser is what players see; an unmet one's notes may be DM prose.
          detail: entity ? entityTeaser(entity) || undefined : undefined,
          picture: ownPicture(record),
          when:
            kind === 'event' && 'day' in record && typeof record.day === 'number'
              ? `Day ${record.day}`
              : undefined,
          href: met ? page : page + record.slug,
          // Players' links only: unmet records are weighed plainly.
          weight: met ? storyWeight(reverseLinks(kind, record.slug).length) : 1,
          unmet: !met,
          body: recordText(record, nameOf, new Set(['name'])),
        },
      ]
    }),
  )
  const sceneDocs = Object.values(scenes).map((scene): SiteDoc => ({
    id: `scene/${scene.slug}`,
    group: 'scene',
    name: scene.name,
    href: `/dm/scenes/${scene.slug}`,
    body: recordText(scene, nameOf, new Set(['name'])),
  }))
  const arcDocs = Object.values(arcs).map((arc): SiteDoc => ({
    id: `arc/${arc.slug}`,
    group: 'arc',
    name: arc.name,
    href: `/dm/arcs/${arc.slug}`,
    body: recordText(arc, nameOf, new Set(['name'])),
  }))
  return [...records, ...sceneDocs, ...arcDocs]
}
