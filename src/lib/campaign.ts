import campaign from '#/data/index.ts'
import type { Effect } from '#/definitions/effect.ts'
import type { Event } from '#/definitions/event.ts'
import { isEntityRef, type EntityKind, type EntityRef } from '#/definitions/kind.ts'
import type { Location, LocationType } from '#/definitions/location.ts'
import { DEFAULT_AVATAR } from '#/definitions/media.ts'
import type { NPC } from '#/definitions/npc.ts'
import type { Membership } from '#/definitions/organization.ts'
import { MEMBERSHIP_STATUSES } from '#/definitions/organization.ts'
import type { Organization } from '#/definitions/organization.ts'
import type { PC } from '#/definitions/pc.ts'
import type { Quest } from '#/definitions/quest.ts'
import type { Session } from '#/definitions/session.ts'

import {
  collectReferences,
  createCampaignReadModel,
  type ReverseLink,
  type SessionDay,
} from './campaign-read-model'
import {
  beasts,
  cards,
  effects,
  events,
  games,
  items,
  locations,
  npcs,
  organizations,
  pcs,
  quests,
  REGISTRIES,
  sessions,
  type Entity,
  type EntityOf,
} from './campaign-registries'
import type { LiveEffect } from './effect-reminders'
import { effectExpiryDay, effectStatus, type EffectStatus } from './effects'
import { eventProse, type ForetoldSource } from './foretold'
import { isRuleRef, ruleOf, termLabel } from './rules'

export type { EntityKind }
export type { Entity, EntityOf }

export const COLLECTIONS: readonly EntityKind[] = [
  'session',
  'event',
  'location',
  'npc',
  'beast',
  'pc',
  'quest',
  'organization',
  'item',
  'effect',
  'card',
  'game',
]

/**
 * Kinds with pages of their own: an index and a page per record. Cards are read on the game played
 * with their deck.
 */
export type IndexedKind = Exclude<EntityKind, 'card'>

export const INDEXED_COLLECTIONS: readonly IndexedKind[] = COLLECTIONS.filter(
  (kind): kind is IndexedKind => kind !== 'card',
)

/** The game played with a card's deck, which lists the card. */
export function gameOfCard(card: { deck: EntityRef<'item'> }): EntityOf<'game'> | undefined {
  return allEntities('game').find((game) => game.data.playedWith?.key === card.deck.key)
}

export const COLLECTION_LABELS: Record<EntityKind, string> = {
  session: 'Sessions',
  event: 'Events',
  location: 'Locations',
  npc: 'NPCs',
  pc: 'PCs',
  beast: 'Beasts',
  quest: 'Quests',
  organization: 'Organizations',
  item: 'Items',
  effect: 'Effects',
  card: 'Cards',
  game: 'Games',
}

const COLLECTION_PATH: Record<EntityKind, string> = {
  session: 'sessions',
  event: 'events',
  location: 'locations',
  npc: 'npcs',
  beast: 'beasts',
  pc: 'pcs',
  quest: 'quests',
  organization: 'organizations',
  item: 'items',
  effect: 'effects',
  card: 'cards',
  game: 'games',
}

const campaignModel = createCampaignReadModel({
  campaign,
  collectionOrder: COLLECTIONS,
  registries: REGISTRIES,
})

export {
  beasts,
  campaign,
  cards,
  effects,
  events,
  games,
  items,
  locations,
  npcs,
  organizations,
  pcs,
  quests,
  sessions,
}

export function resolveRef(ref: EntityRef): Entity | undefined {
  return campaignModel.entities[ref.ref].byKey.get(ref.key)
}

export function refLink(
  ref: EntityRef,
): { kind: EntityKind; slug: string; name: string } | undefined {
  const entity = resolveRef(ref)
  if (!entity) return undefined
  return { kind: entity.kind, slug: entity.slug, name: entity.data.name }
}

export function sessionEvents(session: Session): readonly Event[] {
  return campaignModel.chronology.sessionEventsBySlug.get(session.slug) ?? []
}

export function eventLocation(event: Event): Location | undefined {
  const entity = resolveRef(event.location)
  return entity?.kind === 'location' ? entity.data : undefined
}

export function npcLocation(npc: Pick<NPC, 'location'>): Location | undefined {
  if (!npc.location) return undefined
  const entity = resolveRef(npc.location)
  return entity?.kind === 'location' ? entity.data : undefined
}

export function locationParent(location: Location): Location | undefined {
  if (!('parent' in location) || !location.parent) return undefined
  const entity = resolveRef(location.parent)
  return entity?.kind === 'location' ? entity.data : undefined
}

export type LocationEntity = EntityOf<'location'>

export function locationChildren(parentSlug: string): LocationEntity[] {
  return allEntities('location')
    .filter((entity) => locationParent(entity.data)?.slug === parentSlug)
    .toSorted((a, b) => compareEntityNames(a.data.name, b.data.name))
}

export function locationConnections(location: Location) {
  return location.connections.map((connection) => {
    const entity = resolveRef(connection.destination)
    if (!entity || entity.kind !== 'location') {
      throw new Error(`Invalid connection destination in ${location.name}: ${connection.id}`)
    }
    return { connection, destination: entity.data }
  })
}

export function locationAncestors(location: Location): Location[] {
  const ancestors: Location[] = []
  let current = locationParent(location)
  while (current) {
    ancestors.unshift(current)
    current = locationParent(current)
  }
  return ancestors
}

export type LocationTreeNode = LocationEntity & { children: LocationTreeNode[] }

/**
 * The location hierarchy below `rootSlug`. Without one: the places on the World, then each other
 * plane of existence (a location with no parent besides the World) with its own places.
 */
export function locationTree(rootSlug?: string): LocationTreeNode[] {
  if (rootSlug === undefined) {
    const planes = allEntities('location').filter(
      (entity) => !locationParent(entity.data) && entity.slug !== locations.world.slug,
    )
    return [
      ...locationTree(locations.world.slug),
      ...planes.map((entity) => ({
        kind: entity.kind,
        slug: entity.slug,
        data: entity.data,
        children: locationTree(entity.slug),
      })),
    ]
  }
  return locationChildren(rootSlug).map((entity) => ({
    kind: entity.kind,
    slug: entity.slug,
    data: entity.data,
    children: locationTree(entity.slug),
  }))
}

export function locationTypeOf(location: Location): LocationType | undefined {
  return 'type' in location ? location.type : undefined
}

export function locationActivityCount(slug: string): number {
  return reverseLinks('location', slug).length
}

export function locationAbsolutePosition(location: Location): [number, number] | undefined {
  if (!('at' in location) || !location.at) return undefined
  const parent = locationParent(location)
  if (!parent || !locationParent(parent)) return location.at
  const parentPos = locationAbsolutePosition(parent)
  if (!parentPos) return location.at
  return [parentPos[0] + location.at[0], parentPos[1] + location.at[1]]
}

export function mapPlottableLocations(): LocationEntity[] {
  return allEntities('location').filter(
    (entity) =>
      'parent' in entity.data &&
      entity.data.parent &&
      locationAbsolutePosition(entity.data) !== undefined,
  )
}

export function membershipOrg(membership: Membership): Organization | undefined {
  const entity = resolveRef(membership.organization)
  return entity?.kind === 'organization' ? entity.data : undefined
}

/**
 * Derive a PC's mechanical stat line (e.g. "Human Warlock 4 · Great Old One
 * Patron") from its structured fields. This is the single place that formats
 * species/class/level/subclass — data files must never restate these in prose.
 */
export function pcStatLine(pc: PC): string {
  const build = [pc.species, pc.class].filter(Boolean).join(' ')
  const withLevel = pc.level ? `${build} ${pc.level}`.trim() : build
  return [withLevel, pc.subclass].filter(Boolean).join(' · ')
}

const PC_STATUS_LABELS: Record<PC['status'], string> = {
  active: 'Active',
  retired: 'Retired',
  occasional: 'Occasional',
}

export function pcStatusLabel(status: PC['status']): string {
  return PC_STATUS_LABELS[status]
}

/** Flatten Content (string | ref token | array | media) to a plain-text preview. */
export function contentToText(content: unknown): string {
  if (typeof content === 'string') return content
  if (isEntityRef(content)) return refLink(content)?.name ?? ''
  if (isRuleRef(content)) return termLabel(ruleOf(content), 'x')
  if (Array.isArray(content)) return content.map(contentToText).filter(Boolean).join(' ')
  return ''
}

/** Derive the short collection-card preview for an entity from canonical data. */
export function entityTeaser(entity: Entity): string {
  if ('notes' in entity.data && entity.data.notes) return contentToText(entity.data.notes)
  if (entity.kind === 'game') return entity.data.summary
  return entity.kind === 'pc' ? pcStatLine(entity.data) : ''
}

/** Route pattern for an entity kind's detail page. */
type EntityTo =
  | '/pcs/detail/$slug'
  | '/npcs/detail/$slug'
  | '/beasts/detail/$slug'
  | '/locations/detail/$slug'
  | '/events/detail/$slug'
  | '/sessions/detail/$slug'
  | '/quests/detail/$slug'
  | '/organizations/detail/$slug'
  | '/items/detail/$slug'
  | '/effects/detail/$slug'
  | '/games/detail/$slug'

/** Route pattern for an entity kind's collection/index page. */
type CollectionTo =
  | '/pcs'
  | '/npcs'
  | '/locations'
  | '/events'
  | '/sessions'
  | '/quests'
  | '/beasts'
  | '/organizations'
  | '/items'
  | '/effects'
  | '/games'

const ENTITY_TO: Record<IndexedKind, EntityTo> = {
  pc: '/pcs/detail/$slug',
  npc: '/npcs/detail/$slug',
  location: '/locations/detail/$slug',
  event: '/events/detail/$slug',
  session: '/sessions/detail/$slug',
  quest: '/quests/detail/$slug',
  beast: '/beasts/detail/$slug',
  organization: '/organizations/detail/$slug',
  item: '/items/detail/$slug',
  effect: '/effects/detail/$slug',
  game: '/games/detail/$slug',
}

const COLLECTION_TO: Record<IndexedKind, CollectionTo> = {
  pc: '/pcs',
  npc: '/npcs',
  location: '/locations',
  event: '/events',
  session: '/sessions',
  quest: '/quests',
  beast: '/beasts',
  organization: '/organizations',
  item: '/items',
  effect: '/effects',
  game: '/games',
}

/** Where a card sits on its game's deck table: the element a link to the card opens. */
export function cardAnchor(slug: string): string {
  return `card-${slug}`
}

/** Where a card is read: on the game played with its deck, or else on the deck itself. */
function cardHome(slug: string): { kind: 'game' | 'item'; slug: string; hash?: string } {
  const card = getEntity('card', slug)
  const game = card ? gameOfCard(card.data) : undefined
  if (game) return { kind: 'game', slug: game.slug, hash: cardAnchor(slug) }
  const deck = card ? resolveRef(card.data.deck) : undefined
  return { kind: 'item', slug: deck?.slug ?? slug }
}

/**
 * Typed router props (`to` + `params`) for an entity's page. A card has no page of its own: it
 * links to its place on its game's deck table.
 */
export function entityLink(
  kind: EntityKind,
  slug: string,
): { to: EntityTo; params: { slug: string }; hash?: string } {
  if (kind === 'card') {
    const home = cardHome(slug)
    return { to: ENTITY_TO[home.kind], params: { slug: home.slug }, hash: home.hash }
  }
  return { to: ENTITY_TO[kind], params: { slug } }
}

/** Typed `to` for an entity kind's collection/index page. */
export function collectionTo(kind: IndexedKind): CollectionTo {
  return COLLECTION_TO[kind]
}

/**
 * Raw path string for an entity's detail page. Prefer {@link entityLink} for
 * `<Link>`/`navigate`; use this only where a plain string is needed (e.g.
 * comparing against `location.pathname`).
 */
export function entityHref(kind: EntityKind, slug: string): string {
  if (kind === 'card') {
    const home = cardHome(slug)
    return `${entityHref(home.kind, home.slug)}${home.hash ? `#${home.hash}` : ''}`
  }
  return `/${COLLECTION_PATH[kind]}/detail/${slug}`
}

export function allEntities<K extends EntityKind>(kind: K): readonly EntityOf<K>[] {
  return campaignModel.entities[kind].all
}

export function getEntity<K extends EntityKind>(kind: K, slug: string): EntityOf<K> | undefined {
  return campaignModel.entities[kind].bySlug.get(slug)
}

/** The reference to the record a player page shows, for links and controls keyed by reference. */
export function entityRefForSlug<K extends EntityKind>(
  kind: K,
  slug: string,
): EntityRef<K> | undefined {
  const registry: Readonly<Record<string, { slug: string }>> = REGISTRIES[kind]
  const key = Object.keys(registry).find((candidate) => registry[candidate]?.slug === slug)
  return key ? { ref: kind, key } : undefined
}

type ReferenceValidationError = {
  ref: EntityRef
  path: string
}

export function validateReferences(): ReferenceValidationError[] {
  const errors: ReferenceValidationError[] = []

  function walk(value: unknown, path: string): void {
    if (isEntityRef(value)) {
      if (!resolveRef(value)) errors.push({ ref: value, path })
      return
    }
    if (!value || typeof value !== 'object') return
    if (Array.isArray(value)) {
      value.forEach((item, index) => walk(item, `${path}[${index}]`))
      return
    }
    for (const [key, child] of Object.entries(value as Record<string, unknown>)) {
      walk(child, `${path}.${key}`)
    }
  }

  for (const kind of COLLECTIONS) {
    for (const entity of allEntities(kind)) {
      walk(entity.data, `${kind}/${entity.slug}`)
    }
  }
  walk(campaign, 'campaign')
  return errors
}

export function reverseLinks(kind: EntityKind, slug: string): readonly ReverseLink[] {
  const target = getEntity(kind, slug)
  return target ? (campaignModel.reverseLinksByEntity.get(target) ?? []) : []
}

export function itemsOwnedBy(kind: EntityKind, slug: string): readonly EntityOf<'item'>[] {
  return sortEntitiesByName(
    allEntities('item').filter((item) => {
      const owner = item.data.currentOwner ? resolveRef(item.data.currentOwner) : undefined
      return owner?.kind === kind && owner.slug === slug
    }),
  )
}

export function itemsCarriedBy(kind: EntityKind, slug: string): readonly EntityOf<'item'>[] {
  return sortEntitiesByName(
    allEntities('item').filter((item) => {
      const carrier = item.data.carriedBy ? resolveRef(item.data.carriedBy) : undefined
      return carrier?.kind === kind && carrier.slug === slug
    }),
  )
}

/**
 * Derive the PCs present in a session purely from references in its events' prose, deduped
 * by slug and resolved to the canonical PC record (so avatars/defaults apply).
 */
export function sessionPcs(session: Session): PC[] {
  const seen = new Set<string>()
  const result: PC[] = []
  for (const event of sessionEvents(session)) {
    for (const ref of collectReferences(eventProse(event))) {
      if (ref.ref !== 'pc' || seen.has(ref.key)) continue
      seen.add(ref.key)
      const entity = resolveRef(ref)
      if (entity?.kind === 'pc') result.push(entity.data)
    }
  }
  return result.toSorted((a, b) => a.name.localeCompare(b.name))
}

export function openQuests(): readonly EntityOf<'quest'>[] {
  return campaignModel.groups.openQuests
}

export function resolvedQuests(): readonly EntityOf<'quest'>[] {
  return campaignModel.groups.resolvedQuests
}

export type QuestProgress = {
  event: EntityOf<'event'>
  campaignDaysAgo: number
}

/** Most recent campaign event explicitly referenced by a quest's synthesis. */
export function questProgress(quest: Quest): QuestProgress | undefined {
  const linkedEventSlugs = new Set(
    collectReferences(quest).flatMap((ref) => {
      if (ref.ref !== 'event') return []
      const entity = resolveRef(ref)
      return entity?.kind === 'event' ? [entity.slug] : []
    }),
  )
  const event = sortedEvents().find((candidate) => linkedEventSlugs.has(candidate.slug))
  if (!event) return undefined

  const currentCampaignDay = sortedEvents()[0]?.data.day ?? event.data.day
  return { event, campaignDaysAgo: Math.max(0, currentCampaignDay - event.data.day) }
}

export function activePcs(): readonly EntityOf<'pc'>[] {
  return campaignModel.groups.activePcs
}

export function nonActivePcs(): readonly EntityOf<'pc'>[] {
  return campaignModel.groups.nonActivePcs
}

type OrganizationMember = {
  kind: 'pc' | 'npc'
  slug: string
}

type OrganizationMemberGroup = {
  status: (typeof MEMBERSHIP_STATUSES)[number]
  ranks: {
    rank: string
    members: OrganizationMember[]
  }[]
}

/** Reverse-scan PCs and NPCs for memberships in the given organization. */
export function organizationMembers(org: Organization): OrganizationMemberGroup[] {
  type MemberEntry = OrganizationMember & {
    name: string
    rank: string
    status: (typeof MEMBERSHIP_STATUSES)[number]
  }

  const entries: MemberEntry[] = []

  const characters: {
    kind: 'pc' | 'npc'
    record: Pick<PC | NPC, 'slug' | 'name' | 'memberships'>
  }[] = [
    ...Object.values(pcs).map((record) => ({ kind: 'pc' as const, record })),
    ...Object.values(npcs).map((record) => ({ kind: 'npc' as const, record })),
  ]

  for (const { kind, record } of characters) {
    for (const membership of record.memberships ?? []) {
      const memberOrg = membershipOrg(membership)
      if (!memberOrg || memberOrg.slug !== org.slug) continue
      entries.push({
        kind,
        slug: record.slug,
        name: record.name,
        rank: membership.rank,
        status: membership.status,
      })
    }
  }

  return MEMBERSHIP_STATUSES.flatMap((status) => {
    const byStatus = entries.filter((entry) => entry.status === status)
    if (byStatus.length === 0) return []

    const rankMap = new Map<string, MemberEntry[]>()
    for (const entry of byStatus) {
      const members = rankMap.get(entry.rank) ?? []
      members.push(entry)
      rankMap.set(entry.rank, members)
    }

    const ranks = [...rankMap.entries()]
      .toSorted(([a], [b]) => a.localeCompare(b))
      .map(([rank, members]) => ({
        rank,
        members: members
          .toSorted((a, b) => a.name.localeCompare(b.name))
          .map(({ kind, slug }) => ({ kind, slug })),
      }))

    return [{ status, ranks }]
  })
}

export function campaignSessions(): readonly EntityOf<'session'>[] {
  return campaignModel.chronology.sessions
}

export function sessionNumber(slug: string): number | undefined {
  return campaignModel.chronology.sessionNumberBySlug.get(slug)
}

export function sortedSessions(): readonly EntityOf<'session'>[] {
  return campaignModel.chronology.sortedSessions
}

export function sessionDays(session: Session): readonly SessionDay[] {
  return campaignModel.chronology.sessionDaysBySlug.get(session.slug) ?? []
}

export function campaignEvents(): readonly EntityOf<'event'>[] {
  return campaignModel.chronology.events
}

/**
 * The places the party has actually been: where a played event happened, and every place that
 * contains it. A place they only heard of is known but not visited.
 */
export function visitedLocationSlugs(): ReadonlySet<string> {
  const visited = new Set<string>()
  for (const { data } of campaignEvents()) {
    for (let place = eventLocation(data); place; place = locationParent(place)) {
      visited.add(place.slug)
    }
  }
  return visited
}

export function sortedEvents(): readonly EntityOf<'event'>[] {
  return campaignModel.chronology.sortedEvents
}

export type SessionTimelineEntry =
  | { kind: 'day'; day: number }
  | {
      kind: 'event'
      day: number
      slug: string
      name: string
      mark: EventMarkVisual
    }

export type SessionTimelineSection = {
  session: { slug: string; number: number; name: string }
  entries: SessionTimelineEntry[]
}

export function sessionTimelineSections(): SessionTimelineSection[] {
  return campaign.sessions.flatMap((session) => {
    const number = sessionNumber(session.slug)
    if (number === undefined) return []

    const entries: SessionTimelineEntry[] = []
    for (const day of sessionDays(session)) {
      entries.push({ kind: 'day', day: day.day })
      for (const event of day.events) {
        entries.push({
          kind: 'event',
          day: event.day,
          slug: event.slug,
          name: event.name,
          mark: eventMarkVisual(event),
        })
      }
    }

    return [
      {
        session: {
          slug: session.slug,
          number,
          name: session.name,
        },
        entries,
      },
    ]
  })
}

function stripLeadingArticle(name: string): string {
  return name.replace(/^the\s+/i, '').trim()
}

/** Sort key that ignores a leading "The " article. */
export function compareEntityNames(a: string, b: string): number {
  return stripLeadingArticle(a).localeCompare(stripLeadingArticle(b))
}

export function sortEntitiesByName<T extends Entity>(entities: readonly T[]): T[] {
  return entities.toSorted((a, b) => compareEntityNames(a.data.name, b.data.name))
}

export function collectionKindFromPath(pathname: string): EntityKind | undefined {
  const segment = pathname.split('/').find(Boolean)
  if (!segment) return undefined
  const entry = Object.entries(COLLECTION_PATH).find(([, path]) => path === segment)
  return entry ? (entry[0] as EntityKind) : undefined
}

/**
 * Slug of the entity detail page for a pathname like `/pcs/detail/jim`. Returns
 * `undefined` for collection/index or other views (e.g. `/locations/map`).
 */
export function entitySlugFromPath(pathname: string): string | undefined {
  const [, view, slug] = pathname.split('/').filter(Boolean)
  return view === 'detail' ? slug : undefined
}

export function sessionSlugForEvent(eventSlug: string): string | undefined {
  return campaignModel.chronology.sessionSlugByEventSlug.get(eventSlug)
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

export function searchEntities(query: string, limit = 20): Entity[] {
  const q = query.trim().toLowerCase()
  if (!q) return []
  const wholeQueryPattern = new RegExp(
    `(^|[^\\p{L}\\p{N}])${escapeRegExp(q)}($|[^\\p{L}\\p{N}])`,
    'u',
  )
  const hits: { entity: Entity; rank: number }[] = []

  for (const kind of COLLECTIONS) {
    for (const entity of allEntities(kind)) {
      const searchText = campaignModel.searchTextByEntity.get(entity)
      if (!searchText?.includes(q)) continue

      const name = entity.data.name.toLowerCase()
      const rank =
        name === q
          ? 0
          : wholeQueryPattern.test(name)
            ? 1
            : name.includes(q)
              ? 2
              : wholeQueryPattern.test(searchText)
                ? 3
                : 4
      hits.push({ entity, rank })
    }
  }

  return hits
    .toSorted((a, b) => a.rank - b.rank)
    .slice(0, limit)
    .map(({ entity }) => entity)
}

export type EffectEntry = {
  effect: EntityOf<'effect'>
  status: EffectStatus
  began: EntityOf<'event'> | undefined
  ended: EntityOf<'event'> | undefined
  expiryDay: number | undefined
}

/** The current campaign day: the latest day any event happened on. */
export function campaignToday(): number {
  return sortedEvents()[0]?.data.day ?? 1
}

/** An effect with its derived status and the events that began and ended it. */
export function effectEntry(effect: EntityOf<'effect'>): EffectEntry {
  const began = resolveRef(effect.data.began)
  const ended = effect.data.ended ? resolveRef(effect.data.ended) : undefined
  const beganEvent = began?.kind === 'event' ? began : undefined
  const beganDay = beganEvent?.data.day ?? campaignToday()
  return {
    effect,
    status: effectStatus(effect.data as Effect, beganDay, campaignToday()),
    began: beganEvent,
    ended: ended?.kind === 'event' ? ended : undefined,
    expiryDay: effectExpiryDay(effect.data as Effect, beganDay),
  }
}

/** Names as prose: `A`, `A and B`, `A, B and C`. */
export function joinNames(names: readonly string[]): string {
  return names.length < 2
    ? (names[0] ?? '')
    : `${names.slice(0, -1).join(', ')} and ${names.at(-1)}`
}

/** Effects active on the latest recorded day, in the shape the DM's live reminders work with. */
export function liveEffects(): LiveEffect[] {
  return allEntities('effect')
    .map(effectEntry)
    .filter((entry) => entry.status === 'active')
    .map(({ effect, began, expiryDay }) => ({
      slug: effect.slug,
      name: effect.data.name,
      bearers: joinNames(effect.data.on.map((ref) => resolveRef(ref)?.data.name ?? ref.key)),
      beganDay: began?.data.day ?? campaignToday(),
      expiryDay,
      data: effect.data as Effect,
    }))
}

const EFFECT_STATUS_ORDER: Record<EffectStatus, number> = { active: 0, expired: 1, ended: 2 }

/** Effects carried by a record, active first, then newest first. */
export function effectsOn(kind: EntityKind, slug: string): EffectEntry[] {
  return allEntities('effect')
    .filter((effect) =>
      effect.data.on.some((ref) => {
        const bearer = resolveRef(ref)
        return bearer?.kind === kind && bearer.slug === slug
      }),
    )
    .map(effectEntry)
    .toSorted(
      (a, b) =>
        EFFECT_STATUS_ORDER[a.status] - EFFECT_STATUS_ORDER[b.status] ||
        (b.began?.data.day ?? 0) - (a.began?.data.day ?? 0),
    )
}

export type EventMarkVisual = { type: 'avatar'; url: string } | { type: 'icon'; name: string }

/**
 * The picture that marks an event: an icon, or the portrait of the referenced character as it
 * looked on the event's campaign day. A PC's previous portrait applies up to its `until` day.
 */
export function eventMarkVisual(event: Pick<Event, 'mark' | 'day'>): EventMarkVisual {
  const { mark } = event
  if (mark.type === 'icon') return mark
  const subject = resolveRef(mark.of)
  if (subject?.kind !== 'pc' && subject?.kind !== 'npc' && subject?.kind !== 'beast')
    return { type: 'avatar', url: DEFAULT_AVATAR }
  const earlier =
    subject.kind === 'pc'
      ? (subject.data.previousPortraits ?? [])
          .filter((portrait) => portrait.until !== undefined && portrait.until >= event.day)
          .toSorted((a, b) => (a.until ?? 0) - (b.until ?? 0))[0]
      : undefined
  return { type: 'avatar', url: earlier?.url ?? subject.data.avatar }
}

/** Every event and item that owns a promise or foretelling, for the DM dashboard's list. */
export function foretoldSources(): ForetoldSource[] {
  return [
    ...allEntities('event').map((event) => ({
      kind: 'event' as const,
      slug: event.slug,
      name: event.data.name,
      day: event.data.day,
      foretold: event.data.foretold,
    })),
    ...allEntities('item').map((item) => ({
      kind: 'item' as const,
      slug: item.slug,
      name: item.data.name,
      foretold: item.data.foretold,
    })),
  ].filter((source) => source.foretold)
}
