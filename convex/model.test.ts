import { describe, expect, it } from 'vitest'

import {
  attune,
  checkFields,
  freshSheet,
  step,
  stepItem,
  stepSpent,
  type InventoryEntry,
  type ItemRef,
} from './model'

const rope: ItemRef = { ref: 'equipment', key: 'rope' }
const ring = (key: string): ItemRef => ({ ref: 'magicItem', key })
const held = (item: ItemRef, attuned = false): InventoryEntry => ({ item, count: 1, attuned })

describe('freshSheet', () => {
  it('starts rested at the given HP with nothing spent or held', () => {
    expect(freshSheet(27)).toMatchObject({
      hp: 27,
      tempHp: 0,
      spentSlots: {},
      inventory: [],
      coins: { cp: 0, sp: 0, gp: 0, pp: 0 },
    })
  })

  it('refuses a negative or fractional HP', () => {
    expect(() => freshSheet(-1)).toThrow(/whole number of 0 or more/)
    expect(() => freshSheet(2.5)).toThrow(/whole number of 0 or more/)
  })
})

describe('step', () => {
  it('never goes below 0', () => expect(step(3, -10, 'hp')).toBe(0))
  it('stops at the max it is given', () => expect(step(20, 10, 'hp', 24)).toBe(24))
  it('caps exhaustion at 6 by itself', () => expect(step(5, 3, 'exhaustion')).toBe(6))
  it('refuses a fractional step', () => expect(() => step(3, 0.5, 'hp')).toThrow(/whole number/))
})

describe('stepSpent', () => {
  it('counts up from nothing', () => expect(stepSpent({}, '1', 1)).toEqual({ '1': 1 }))
  it('drops a counter back at 0', () =>
    expect(stepSpent({ '1': 1, '2': 1 }, '1', -2)).toEqual({ '2': 1 }))
  it('stops at the max it is given', () =>
    expect(stepSpent({ '3': 2 }, '3', 5, 3)).toEqual({ '3': 3 }))
})

describe('stepItem', () => {
  it('adds a new item and merges more of it', () => {
    const once = stepItem([], rope, 2)
    expect(stepItem(once, rope, 1)).toEqual([{ item: rope, count: 3, attuned: false }])
  })

  it('removes an item whose count reaches 0', () => {
    expect(stepItem([held(rope)], rope, -5)).toEqual([])
  })

  it('ignores taking away an item the PC does not hold', () => {
    expect(stepItem([], rope, -1)).toEqual([])
  })
})

describe('attune', () => {
  it('attunes to a held item', () => {
    expect(attune([held(ring('a'))], ring('a'), true)).toEqual([held(ring('a'), true)])
  })

  it('refuses an item the PC does not hold', () => {
    expect(() => attune([], ring('a'), true)).toThrow(/does not hold/)
  })

  it('refuses a fourth attunement', () => {
    const three = ['a', 'b', 'c'].map((key) => held(ring(key), true))
    expect(() => attune([...three, held(ring('d'))], ring('d'), true)).toThrow(/At most 3/)
  })
})

describe('checkFields', () => {
  it('accepts a valid change', () => {
    expect(() => checkFields({ hp: 5, deathSaves: { successes: 1, failures: 2 } })).not.toThrow()
  })

  it('refuses out-of-range death saves and exhaustion', () => {
    expect(() => checkFields({ deathSaves: { successes: 4, failures: 0 } })).toThrow(/at most 3/)
    expect(() => checkFields({ exhaustion: 7 })).toThrow(/at most 6/)
  })

  it('refuses duplicate items, empty entries and duplicate effect ids', () => {
    expect(() => checkFields({ inventory: [held(rope), held(rope)] })).toThrow(/only once/)
    expect(() => checkFields({ inventory: [{ item: rope, count: 0, attuned: false }] })).toThrow(
      /count of 1 or more/,
    )
    const effect = {
      id: 'x',
      name: 'Poisoned',
      duration: '1 hour',
      source: 'dm' as const,
      hiddenFromPlayer: false,
    }
    expect(() => checkFields({ effects: [effect, effect] })).toThrow(/unique/)
  })
})
