import { describe, expect, it } from 'vitest'

import type { Vehicle } from '#/definitions/vehicle'

import { vehicleDecks, vehiclePeople, vehicleSpecs, weaponCount } from './vehicle-view'

const whale = {
  name: 'The Whale',
  slug: 'the-whale',
  icon: 'gi/GiCargoShip',
  class: 'flying-warship',
  travels: ['air', 'sea'],
  size: { length: 200, beam: 50, decks: 6 },
  capacity: { people: 1000, packed: 2000 },
  armament: [],
  captain: { ref: 'npc', key: 'sylvia' },
  owner: null,
} as Vehicle

describe('vehicle view', () => {
  it('lists class, elements, size and capacity in metres and people', () => {
    expect(vehicleSpecs(whale)).toEqual([
      { label: 'Class', value: 'Flying warship' },
      { label: 'Travels', value: 'Air, Sea' },
      { label: 'Length', value: '200 m' },
      { label: 'Beam', value: '50 m' },
      { label: 'Decks', value: '6' },
      { label: 'Carries', value: '1,000 people' },
      { label: 'Packed', value: '2,000 people' },
    ])
  })

  it('counts weapons with plurals', () => {
    expect(weaponCount({ count: 40, weapon: 'cannon' })).toBe('40 cannons')
    expect(weaponCount({ count: 1, weapon: 'harpoon gun' })).toBe('1 harpoon gun')
    expect(weaponCount({ count: 3, weapon: 'ballista' })).toBe('3 ballistas')
    expect(weaponCount({ count: 2, weapon: 'torch' })).toBe('2 torches')
  })

  it('names only the people it knows', () => {
    expect(vehiclePeople(whale)).toEqual([{ label: 'Captain', ref: { ref: 'npc', key: 'sylvia' } }])
  })

  it('finds the decks aboard it and drops its name from theirs', () => {
    const locations = {
      main: { name: 'The Whale Main Deck', aboard: { ref: 'vehicle', key: 'whale' } },
      hold: { name: 'Cargo hold', aboard: { ref: 'vehicle', key: 'whale' } },
      dock: { name: 'Dock' },
      other: { name: 'Other Deck', aboard: { ref: 'vehicle', key: 'other' } },
    } as const
    expect(vehicleDecks('whale', 'The Whale', locations)).toEqual([
      { key: 'main', name: 'Main Deck' },
      { key: 'hold', name: 'Cargo hold' },
    ])
  })
})
