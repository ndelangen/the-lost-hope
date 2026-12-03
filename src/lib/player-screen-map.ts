import { getEntity, locationChildren, locationConnections } from '#/lib/campaign'
import { SOURCE_REGISTRIES } from '#/lib/campaign-registries'
import {
  buildLocationExplorationMap,
  type LocationHierarchyMapPoint,
} from '#/lib/location-hierarchy-map'

/**
 * The places to mark on a location's map on the player screen: only those the party has met, read
 * from the player projection so the screen never gives away an unmet place.
 */
export function playerScreenMapPlaces(locationKey: string): LocationHierarchyMapPoint[] {
  const source = Object.hasOwn(SOURCE_REGISTRIES.location, locationKey)
    ? SOURCE_REGISTRIES.location[locationKey as keyof typeof SOURCE_REGISTRIES.location]
    : undefined
  const location = source ? getEntity('location', source.slug) : undefined
  if (!location) return []
  return buildLocationExplorationMap(
    location.data,
    locationChildren(location.slug),
    locationConnections(location.data),
  ).points
}
