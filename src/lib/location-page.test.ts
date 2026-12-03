import { describe, expect, it } from 'vitest'

import { getEntity } from '#/lib/campaign'
import { entityContextData } from '#/lib/entity-context-data'
import { locationPageContext } from '#/lib/location-page'

describe('locationPageContext', () => {
  const fairhaven = getEntity('location', 'fairhaven')!
  const data = entityContextData(fairhaven)
  const { residents, context } = locationPageContext(data, [
    'the-sundered-march',
    'mortimer-s-shop',
  ])

  it('lifts the people who live there out of the connections', () => {
    expect(residents.map((resident) => resident.name)).toContain('Mayor of Fairhaven')
    expect(context.connections.some((connection) => connection.label === 'Home of')).toBe(false)
  })

  it('leaves out what the page already shows above', () => {
    const shown = new Set(['Contains', 'Within', 'Home of', 'Base of'])
    expect(context.connections.every((connection) => !shown.has(connection.label))).toBe(true)
    expect(context.sources.some((source) => source.entity.slug === 'mortimer-s-shop')).toBe(false)
    for (const resident of residents)
      expect(context.sources.some((source) => source.entity.slug === resident.slug)).toBe(false)
  })
})
