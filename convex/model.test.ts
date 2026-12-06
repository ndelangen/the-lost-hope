import { describe, expect, it } from 'vitest'

import {
  applyChange,
  attune,
  changeBetween,
  checkFields,
  freshSheet,
  step,
  ON_YOU,
  stepItem,
  stepSpent,
  type InventoryEntry,
  type ItemRef,
  type SheetFields,
} from './model'

const rope: ItemRef = { ref: 'equipment', key: 'rope' }
const ring = (key: string): ItemRef => ({ ref: 'magicItem', key })
const held = (item: ItemRef, attuned = false, into = ON_YOU.id): InventoryEntry => ({
  item,
  in: into,
  count: 1,
  attuned,
})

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
    const once = stepItem([], rope, ON_YOU.id, 2)
    expect(stepItem(once, rope, ON_YOU.id, 1)).toEqual([
      { item: rope, in: ON_YOU.id, count: 3, attuned: false },
    ])
  })

  it('keeps the same item in two containers apart', () => {
    const both = stepItem(stepItem([], rope, ON_YOU.id, 1), rope, 'pack', 2)
    expect(both).toEqual([held(rope), { ...held(rope, false, 'pack'), count: 2 }])
  })

  it('removes an item whose count reaches 0', () => {
    expect(stepItem([held(rope)], rope, ON_YOU.id, -5)).toEqual([])
  })

  it('ignores taking away an item the PC does not hold', () => {
    expect(stepItem([], rope, ON_YOU.id, -1)).toEqual([])
  })
})

describe('attune', () => {
  it('attunes to a held item', () => {
    expect(attune([held(ring('a'))], ring('a'), ON_YOU.id, true)).toEqual([held(ring('a'), true)])
  })

  it('refuses an item the PC does not hold', () => {
    expect(() => attune([], ring('a'), ON_YOU.id, true)).toThrow(/does not hold/)
  })

  it('refuses a fourth attunement', () => {
    const three = ['a', 'b', 'c'].map((key) => held(ring(key), true))
    expect(() => attune([...three, held(ring('d'))], ring('d'), ON_YOU.id, true)).toThrow(
      /At most 3/,
    )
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
    expect(() =>
      checkFields({ inventory: [{ item: rope, in: ON_YOU.id, count: 0, attuned: false }] }),
    ).toThrow(/count of 1 or more/)
    const effect = {
      id: 'x',
      about: { ref: 'rule' as const, key: 'poisoned' },
      source: 'dm' as const,
      hiddenFromPlayer: false,
    }
    expect(() => checkFields({ effects: [effect, effect] })).toThrow(/unique/)
  })
})

describe('a change', () => {
  const NOW = 1_700_000_000_000
  const bless = { ref: 'spell' as const, key: 'bless' }
  const poisoned = {
    id: 'p1',
    about: { ref: 'rule' as const, key: 'poisoned' },
    source: 'dm' as const,
    hiddenFromPlayer: false,
  }
  const curse = {
    ...poisoned,
    id: 'c1',
    about: { ref: 'effect' as const, key: 'curse' },
    hiddenFromPlayer: true,
  }
  const before: SheetFields = {
    ...freshSheet(30),
    spentSlots: { '1': 1 },
    effects: [poisoned, curse],
    inventory: [held(rope), held(ring('a'), true)],
    coins: { cp: 0, sp: 0, gp: 10, pp: 0 },
  }
  const after: SheetFields = {
    ...before,
    hp: 18,
    tempHp: 5,
    spentSlots: { '2': 1 },
    spentUses: { rage: 2 },
    effects: [curse, { ...poisoned, id: 'b1', about: { ref: 'spell' as const, key: 'bless' } }],
    inventory: [{ ...held(rope), count: 3 }, held(ring('b'), true)],
    coins: { cp: 0, sp: 0, gp: 4, pp: 1 },
    concentration: { spell: bless, level: 1, started: 0 },
    concentrationCheck: { damage: 12, dc: 10 },
    down: 'stable',
    companion: { level: 2, damage: 3, spent: { touch: 1 } },
    prepared: [bless],
    heroicInspiration: true,
    deathSaves: { successes: 3, failures: 1 },
  }

  it('is nothing between two equal sheets', () => {
    expect(changeBetween(before, { ...before })).toBeUndefined()
  })

  it('turns one sheet into the other, and back again', () => {
    const forward = changeBetween(before, after)!
    expect(forward.step).toEqual({ hp: -12, tempHp: 5 })
    expect(forward.coins).toEqual({ gp: -6, pp: 1 })
    expect(forward.endEffects).toEqual(['p1'])
    const stamped = { ...after, concentration: { spell: bless, level: 1, started: NOW } }
    expect(applyChange(before, forward, NOW)).toEqual(stamped)

    const back = applyChange(stamped, changeBetween(after, before)!, NOW)
    // An item or effect that comes back joins the end of its list.
    expect({
      ...back,
      inventory: back.inventory.toSorted(byKey),
      effects: back.effects.toSorted(byId),
    }).toEqual({
      ...before,
      inventory: before.inventory.toSorted(byKey),
      effects: before.effects.toSorted(byId),
    })
    expect(back.concentration).toBeUndefined()
  })

  it('adds, moves into and takes away containers, and undoes it', () => {
    const pack = { id: 'pack', name: 'Backpack' }
    const packed = { ...before, containers: [ON_YOU, pack] }
    const moved = {
      ...packed,
      inventory: [held(ring('a'), true), { ...held(rope), in: 'pack' }],
    }
    const forward = changeBetween(before, moved)!
    expect(forward.containers).toEqual({ put: [pack] })
    expect(forward.items).toEqual([
      { item: rope, in: ON_YOU.id, by: -1 },
      { item: rope, in: 'pack', by: 1 },
    ])
    expect(applyChange(before, forward, NOW).inventory.toSorted(byKey)).toEqual(
      moved.inventory.toSorted(byKey),
    )
    const back = applyChange(moved, changeBetween(moved, before)!, NOW)
    expect(back.containers).toEqual([ON_YOU])
    expect(back.inventory.toSorted(byKey)).toEqual(before.inventory.toSorted(byKey))
  })

  it('refuses to take away On you, or a container with something in it', () => {
    const packed = {
      ...before,
      containers: [ON_YOU, { id: 'pack', name: 'Backpack' }],
      inventory: [{ ...held(rope), in: 'pack' }],
    }
    expect(() => applyChange(packed, { containers: { remove: ['pack'] } }, NOW)).toThrow(/Empty/)
    expect(() => applyChange(packed, { containers: { remove: [ON_YOU.id] } }, NOW)).toThrow(/stays/)
    expect(() =>
      applyChange(before, { items: [{ item: rope, in: 'nowhere', by: 1 }] }, NOW),
    ).toThrow(/container the sheet doesn't have/)
  })

  it('adds up with what another device changed meanwhile', () => {
    const damage = changeBetween(before, { ...before, hp: 25 })!
    const elsewhere = { ...before, hp: 20, effects: [...before.effects, { ...curse, id: 'c2' }] }
    const merged = applyChange(elsewhere, damage, NOW)
    expect(merged.hp).toBe(15)
    expect(merged.effects).toHaveLength(3)
  })

  it('leaves alone an effect neither sheet mentions', () => {
    const visible = (sheet: SheetFields) => ({
      ...sheet,
      effects: sheet.effects.filter((effect) => !effect.hiddenFromPlayer),
    })
    const ended = changeBetween(visible(before), { ...visible(before), effects: [] })!
    expect(applyChange(before, ended, NOW).effects).toEqual([curse])
  })

  it('never takes hit points or coins below 0, and refuses an invalid sheet', () => {
    expect(applyChange(before, { step: { hp: -99 }, coins: { gp: -99 } }, NOW)).toMatchObject({
      hp: 0,
      coins: { gp: 0 },
    })
    expect(() => applyChange(before, { step: { hp: 0.5 } }, NOW)).toThrow(/whole number/)
    expect(() =>
      applyChange(before, { set: { deathSaves: { successes: 4, failures: 0 } } }, NOW),
    ).toThrow(/at most 3/)
  })

  it('skips an attunement to an item that is gone', () => {
    const gone = applyChange(
      before,
      { attuned: [{ item: ring('zz'), in: ON_YOU.id, attuned: true }] },
      NOW,
    )
    expect(gone.inventory).toEqual(before.inventory)
  })
})

const byKey = (left: InventoryEntry, right: InventoryEntry) =>
  left.item.key.localeCompare(right.item.key)
const byId = (left: { id: string }, right: { id: string }) => left.id.localeCompare(right.id)
