import { expect, test } from 'vitest'

import {
  compareCreatureFacets,
  creatureCr,
  creatureHabitats,
  creatureType,
} from './library-creature-facets'

test('reads a typed creature from its stat block', () => {
  const ghoul = { group: 'Undead', creature: { cr: '1', type: 'undead', habitats: ['Swamps'] } }
  expect(creatureCr(ghoul)).toBe('CR 1')
  expect(creatureType(ghoul)).toBe('Undead')
  expect(creatureHabitats(ghoul)).toEqual(['Swamp'])
})

test('maps an older printed type to the fifth-edition one it names first', () => {
  expect(creatureType({ group: 'Medium natural animate (undead)' })).toBe('Undead')
  expect(creatureType({ group: 'Aberrant magical beast (aquatic)' })).toBe('Monstrosity')
  expect(creatureType({ group: 'Fiend (Demon)' })).toBe('Fiend')
  expect(creatureType({ group: 'Vermin' })).toBe('Beast')
  expect(creatureType({ group: 'Unclassified' })).toBe('Other')
  expect(creatureCr({ group: 'Vermin' })).toBe('No challenge rating')
})

test('files printed habitats under the Monster Manual ones', () => {
  const habitats = (printed: string[]) =>
    creatureHabitats({ group: 'Beast', creature: { habitats: printed } })
  expect(habitats(['Nine Hells', 'Astral Sea'])).toEqual(['Planar'])
  expect(habitats(['Tropical jungle', 'Earthen burrows', 'Ruins', 'Chult'])).toEqual([
    'Forest',
    'Underdark',
    'Ruins and dungeons',
  ])
  expect(habitats(['Sea of Moving Ice'])).toEqual(['Arctic'])
  expect(habitats(['Chult'])).toEqual(['Other places'])
  expect(creatureHabitats({ group: 'Beast' })).toEqual(['No habitat listed'])
})

test('orders challenge ratings low to high with catch-alls last', () => {
  expect(
    ['No challenge rating', 'CR 10', 'CR 1/2', 'CR 2', 'CR 0', 'CR 1/8'].toSorted(
      compareCreatureFacets,
    ),
  ).toEqual(['CR 0', 'CR 1/8', 'CR 1/2', 'CR 2', 'CR 10', 'No challenge rating'])
  expect(['Other', 'Undead', 'Beast'].toSorted(compareCreatureFacets)).toEqual([
    'Beast',
    'Undead',
    'Other',
  ])
})
