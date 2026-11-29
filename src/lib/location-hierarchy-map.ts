import type { Location, LocationConnection } from '#/definitions/location'
import type { LocationEntity } from '#/lib/campaign'

export type LocationHierarchyMapPoint = {
  id: string
  slug: string
  name: string
  connection?: { type: LocationConnection['type']; label: string }
  icon?: string
  left: number
  top: number
  current: boolean
  /** A place the party has not met, which only the DM's map shows. */
  unmet?: true
  /** A place the party knows of but has never been to. */
  unvisited?: true
}

export type LocationHierarchyMapModel = {
  asset: Location['map']
  points: LocationHierarchyMapPoint[]
}

const LOCATION_MAP_EDGE_INSET_RATIO = 0.08
/** How far apart two pins must sit, as a share of the map: just enough that they never overlap. */
export const LOCATION_MAP_MIN_POINT_SEPARATION_RATIO = 0.055

export function buildLocationHierarchyMap(
  owner: Location,
  locations: readonly LocationEntity[],
  currentSlug?: string,
): LocationHierarchyMapModel {
  const points = locations.flatMap((entity) => {
    if (!('at' in entity.data) || !entity.data.at) return []

    return [
      {
        id: `location:${entity.slug}`,
        slug: entity.slug,
        name: entity.data.name,
        icon: entity.data.icon,
        left: (entity.data.at[0] / owner.map.width) * 100,
        top: (entity.data.at[1] / owner.map.height) * 100,
        current: entity.slug === currentSlug,
      },
    ]
  })

  return { asset: owner.map, points }
}

export function buildLocationExplorationMap(
  owner: Location,
  children: readonly LocationEntity[],
  connections: readonly { connection: LocationConnection; destination: Location }[],
): LocationHierarchyMapModel {
  const map = buildLocationHierarchyMap(owner, children)
  return {
    ...map,
    points: [
      ...map.points,
      ...connections.map(({ connection, destination }) => ({
        id: `connection:${connection.id}`,
        slug: destination.slug,
        name: destination.name,
        icon: connection.type === 'portal' ? 'gi/GiMagicPortal' : destination.icon,
        connection: { type: connection.type, label: connection.label },
        left: (connection.at[0] / owner.map.width) * 100,
        top: (connection.at[1] / owner.map.height) * 100,
        current: false,
      })),
    ],
  }
}

/** The map with each place the party knows but has never visited marked as such. */
export function markUnvisitedPlaces(
  map: LocationHierarchyMapModel,
  visited: ReadonlySet<string>,
): LocationHierarchyMapModel {
  return {
    ...map,
    points: map.points.map((point) =>
      point.connection || point.unmet || visited.has(point.slug)
        ? point
        : { ...point, unvisited: true as const },
    ),
  }
}

export function locationMapPointLabel(point: LocationHierarchyMapPoint): string {
  return point.connection ? `${point.connection.label} → ${point.name}` : point.name
}

export function coordinatesWithinMapInset(
  coordinates: readonly [number, number],
  map: Location['map'],
): boolean {
  const [x, y] = coordinates
  const horizontalInset = map.width * LOCATION_MAP_EDGE_INSET_RATIO
  const verticalInset = map.height * LOCATION_MAP_EDGE_INSET_RATIO

  return (
    x >= horizontalInset &&
    x <= map.width - horizontalInset &&
    y >= verticalInset &&
    y <= map.height - verticalInset
  )
}

export function normalizedMapCoordinateDistance(
  first: readonly [number, number],
  second: readonly [number, number],
  map: Location['map'],
): number {
  return Math.hypot((first[0] - second[0]) / map.width, (first[1] - second[1]) / map.height)
}

/** A spot on a map as a fraction of its width and height, from 0 to 1. */
export type MapFraction = readonly [number, number]

/**
 * Where a place dragged to `fraction` would sit on `map`: whole map pixels, kept clear of the map
 * edges. `blockedBy` names the first other place it would overlap, which leaves the move unsaved.
 */
export function placeDraggedPoint(
  fraction: MapFraction,
  map: Location['map'],
  others: readonly { name: string; at: readonly [number, number] }[],
): { at: [number, number]; blockedBy?: string } {
  const inset = LOCATION_MAP_EDGE_INSET_RATIO
  const clamp = (value: number) => Math.min(1 - inset, Math.max(inset, value))
  const at: [number, number] = [
    Math.round(clamp(fraction[0]) * map.width),
    Math.round(clamp(fraction[1]) * map.height),
  ]
  const blocker = others.find(
    (other) =>
      normalizedMapCoordinateDistance(at, other.at, map) < LOCATION_MAP_MIN_POINT_SEPARATION_RATIO,
  )
  return blocker ? { at, blockedBy: blocker.name } : { at }
}

type SourceLocation = Location & { slug: string }

/**
 * A location's map for the DM: every place recorded directly within it, met by the party or not.
 * Unmet places are marked so the map links them to their DM page.
 */
export function sourceLocationMap(
  owner: SourceLocation,
  locations: Readonly<Record<string, SourceLocation>>,
  met: (slug: string) => boolean,
): LocationHierarchyMapModel {
  const ownerKey = Object.keys(locations).find((key) => locations[key]?.slug === owner.slug)
  const points = Object.values(locations).flatMap((location) => {
    if (!location.parent || location.parent.key !== ownerKey || !location.at) return []
    return [
      {
        id: `location:${location.slug}`,
        slug: location.slug,
        name: location.name,
        icon: location.icon,
        left: (location.at[0] / owner.map.width) * 100,
        top: (location.at[1] / owner.map.height) * 100,
        current: false,
        ...(met(location.slug) ? {} : { unmet: true as const }),
      },
    ]
  })
  return { asset: owner.map, points }
}
