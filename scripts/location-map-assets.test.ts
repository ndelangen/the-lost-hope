import { describe, expect, it } from 'vitest'

import locations from '../src/data/locations/_index'
import { responsiveImageFor } from '../src/lib/public-media'
import { RESPONSIVE_IMAGE_SOURCES } from './image-sources'

const mapSources = RESPONSIVE_IMAGE_SOURCES.filter((source) =>
  Object.values(locations).some((location) => location.map.url === source.logicalSource),
)

describe('location map assets', () => {
  it('keeps scene illustrations separate from navigation map artwork', () => {
    for (const source of mapSources) {
      expect({ source: source.logicalSource, role: source.role }).toMatchObject({ role: 'map' })
    }
  })

  it('uses the same 3:2 ratio for every illustrated and schematic map', () => {
    for (const location of Object.values(locations)) {
      expect(location.map.width / location.map.height).toBe(1.5)
    }
  })

  // The size list records each original's dimensions; media:sync encoded every variant from it.
  it.each(mapSources)('matches the source dimensions and delivery variants for $id', (source) => {
    const delivery = responsiveImageFor(source.logicalSource)
    expect(delivery).toBeDefined()
    expect(delivery!.width / delivery!.height).toBe(1.5)
    for (const location of Object.values(locations)) {
      if (location.map.url !== source.logicalSource) continue
      expect(location.map.width).toBe(delivery!.width)
      expect(location.map.height).toBe(delivery!.height)
    }
    for (const candidate of delivery!.candidates)
      expect(Math.abs(candidate.height - candidate.width / 1.5)).toBeLessThanOrEqual(0.5)
  })
})
