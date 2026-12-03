import { describe, expect, it } from 'vitest'

import { allEntities, getEntity } from '#/lib/campaign'
import { SOURCE_REGISTRIES } from '#/lib/campaign-registries'
import { playerScreenMapPlaces } from '#/lib/player-screen-map'

const keyOf = (slug: string) =>
  Object.entries(SOURCE_REGISTRIES.location).find(([, record]) => record.slug === slug)?.[0]

describe('playerScreenMapPlaces', () => {
  it('marks the places inside a met location', () => {
    const places = playerScreenMapPlaces(keyOf('fairhaven')!)
    expect(places.map((place) => place.name)).toContain('Mortimer’s Shop')
  })

  it('never marks a place the party has not met', () => {
    for (const location of allEntities('location'))
      for (const place of playerScreenMapPlaces(keyOf(location.slug)!))
        expect(getEntity('location', place.slug)).toBeDefined()
  })

  it('marks nothing for an unknown location', () => {
    expect(playerScreenMapPlaces('no_such_place')).toEqual([])
  })
})
