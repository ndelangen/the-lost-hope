import { describe, expect, it } from 'vitest'

import {
  applyChange,
  applyHoldChange,
  attune,
  bagChangeBetween,
  changeBetween,
  checkFields,
  atMaxHp,
  freshSheet,
  handOver,
  step,
  ON_YOU,
  stackId,
  stepItem,
  stepSpent,
  takeOut,
  type InventoryEntry,
  type ItemRef,
  type SheetFields,
} from './model'

const rope: ItemRef = { ref: 'equipment', key: 'rope' }
const ring = (key: string): ItemRef => ({ ref: 'magicItem', key })
const bag: ItemRef = { ref: 'equipment', key: 'backpack' }
const held = (item: ItemRef, attuned = false, into = ON_YOU): InventoryEntry => ({
  id: stackId(item, into),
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
  it('never takes more tokens than there are', () => expect(step(1, -2, 'dmTokens')).toBe(0))
})

describe('stepSpent', () => {
  it('counts up from nothing', () => expect(stepSpent({}, '1', 1)).toEqual({ '1': 1 }))
  it('drops a counter back at 0', () =>
    expect(stepSpent({ '1': 1, '2': 1 }, '1', -2)).toEqual({ '2': 1 }))
  it('stops at the max it is given', () =>
    expect(stepSpent({ '3': 2 }, '3', 5, 3)).toEqual({ '3': 3 }))
})

describe('stepItem', () => {
  const onYou = { id: stackId(rope, ON_YOU), item: rope, in: ON_YOU }

  it('adds a new item and merges more of it', () => {
    const once = stepItem([], onYou, 2)
    expect(stepItem(once, onYou, 1)).toEqual([{ ...onYou, count: 3, attuned: false }])
  })

  it('keeps the same item in two containers apart', () => {
    const inPack = { id: stackId(rope, 'pack'), item: rope, in: 'pack' }
    const both = stepItem(stepItem([], onYou, 1), inPack, 2)
    expect(both).toEqual([held(rope), { ...held(rope, false, 'pack'), count: 2 }])
  })

  it('removes an item whose count reaches 0', () => {
    expect(stepItem([held(rope)], onYou, -5)).toEqual([])
  })

  it('ignores taking away an item the PC does not hold', () => {
    expect(stepItem([], onYou, -1)).toEqual([])
  })
})

describe('attune', () => {
  const a = held(ring('a'))

  it('attunes to a held item', () => {
    expect(attune([a], a.id, true)).toEqual([held(ring('a'), true)])
  })

  it('refuses an item the PC does not hold', () => {
    expect(() => attune([], a.id, true)).toThrow(/does not hold/)
  })

  it('refuses a fourth attunement', () => {
    const three = ['a', 'b', 'c'].map((key) => held(ring(key), true))
    const d = held(ring('d'))
    expect(() => attune([...three, d], d.id, true)).toThrow(/At most 3/)
  })
})

describe('giving to another PC', () => {
  const pack = { ...held(bag), id: 'p1' }
  const ropes = { ...held(rope, false, 'p1'), count: 3 }
  const javelins = { ...held(ring('javelin')), count: 7 }
  const mace = held(ring('mace'), true)

  it('hands some of a stack over, joining what the other PC has on them', () => {
    const { rest, handed } = takeOut([javelins], javelins.id, 2)
    expect(rest).toEqual([{ ...javelins, count: 5 }])
    expect(handOver([{ ...javelins, count: 1 }], handed, false)).toEqual([
      { ...javelins, count: 3 },
    ])
  })

  it('hands a whole container over with what is in it, and ends attunement', () => {
    const inPack = { ...mace, id: stackId(ring('mace'), 'p1'), in: 'p1' }
    const { rest, handed } = takeOut([pack, ropes, inPack, javelins], 'p1', 1)
    expect(rest).toEqual([javelins])
    const given = handOver([], handed, false)
    expect(given).toEqual([pack, ropes, { ...inPack, attuned: false }])
  })

  it('moves a stack that sat in a container onto the other PC', () => {
    const { handed } = takeOut([pack, ropes], ropes.id, 3)
    expect(handOver([], handed, false)).toEqual([{ ...held(rope), count: 3 }])
  })

  it('refuses more than there is, and a unique item the other PC already has', () => {
    expect(() => takeOut([javelins], javelins.id, 8)).toThrow(/Can't give 8 of 7/)
    expect(() => takeOut([], 'nothing', 1)).toThrow(/does not hold/)
    const { handed } = takeOut([mace], mace.id, 1)
    expect(() => handOver([held(ring('mace'))], handed, true)).toThrow(/already have/)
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

  it('refuses duplicate entries, empty ones, lost or looping containers and duplicate effects', () => {
    expect(() => checkFields({ inventory: [held(rope), held(rope)] })).toThrow(/unique/)
    expect(() => checkFields({ inventory: [{ ...held(rope), count: 0 }] })).toThrow(
      /count of 1 or more/,
    )
    expect(() => checkFields({ inventory: [held(rope, false, 'pack')] })).toThrow(
      /which the sheet doesn't have/,
    )
    const pack = { ...held(bag), id: 'p1', in: 'p2' }
    const other = { ...held(bag), id: 'p2', in: 'p1' }
    expect(() => checkFields({ inventory: [pack, other] })).toThrow(/inside itself/)
    const effect = {
      id: 'x',
      about: { ref: 'rule' as const, key: 'poisoned' },
      source: 'dm' as const,
      hiddenFromPlayer: false,
    }
    expect(() => checkFields({ effects: [effect, effect] })).toThrow(/unique/)
  })
})

describe('tokens', () => {
  it('start absent, which counts as none, and step from there', () => {
    const sheet = freshSheet(20)
    expect(sheet.dmTokens).toBeUndefined()
    const awarded = applyChange(sheet, { step: { dmTokens: 2, curseTokens: 1 } }, 0)
    expect(awarded).toMatchObject({ dmTokens: 2, curseTokens: 1 })
    expect(applyChange(awarded, { step: { curseTokens: -1 } }, 0).curseTokens).toBe(0)
  })

  it('are undone by the change the other way round, from a sheet without the fields', () => {
    const before = freshSheet(20)
    const after = applyChange(before, { step: { dmTokens: 1 } }, 0)
    expect(changeBetween(before, after)).toEqual({ step: { dmTokens: 1 } })
    expect(changeBetween(after, before)).toEqual({ step: { dmTokens: -1 } })
    expect(changeBetween(before, { ...before, dmTokens: 0, curseTokens: 0 })).toBeUndefined()
  })

  it('must be whole and 0 or more', () => {
    expect(() => checkFields({ dmTokens: -1 })).toThrow(/dmTokens/)
    expect(() => checkFields({ curseTokens: 1.5 })).toThrow(/curseTokens/)
  })
})

describe('a new hit point maximum', () => {
  it('keeps the damage taken when the maximum rises', () => {
    expect(atMaxHp(freshSheet(51), 61)).toMatchObject({ hp: 61, maxHp: 61 })
    expect(atMaxHp({ ...freshSheet(51), hp: 30 }, 61).hp).toBe(40)
  })

  it('comes back to the same number when a page with the older maximum counted in between', () => {
    const hurt = { ...freshSheet(61), hp: 40 }
    expect(atMaxHp(atMaxHp(hurt, 51), 61)).toEqual(hurt)
  })

  it('leaves someone at 0 there, and takes nobody to 0', () => {
    expect(atMaxHp({ ...freshSheet(51), hp: 0 }, 61).hp).toBe(0)
    expect(atMaxHp({ ...freshSheet(60), hp: 5 }, 44).hp).toBe(1)
  })

  it('caps a sheet that names no maximum, or counts from the one it is told', () => {
    const { maxHp: _maxHp, ...older } = freshSheet(60)
    expect(atMaxHp(older, 44)).toMatchObject({ hp: 44, maxHp: 44 })
    expect(atMaxHp({ ...older, hp: 35 }, 44).hp).toBe(35)
    expect(atMaxHp({ ...older, hp: 40 }, 61, 51).hp).toBe(50)
  })

  it('never lets a change raise hit points above it', () => {
    expect(applyChange(freshSheet(44), { step: { hp: 16 } }, 0).hp).toBe(44)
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

  it('adds a container, moves into it and nests it, and undoes it', () => {
    const pack = { ...held(bag), id: 'p1' }
    const holding = { ...held(ring('holding')), id: 'h1' }
    const packed = {
      ...before,
      inventory: [
        held(ring('a'), true),
        { ...pack, in: 'h1' },
        holding,
        { ...held(rope, false, 'p1') },
      ],
    }
    const forward = changeBetween(before, packed)!
    expect(forward.items).toEqual([
      { id: stackId(rope, ON_YOU), item: rope, in: ON_YOU, by: -1 },
      { id: 'p1', item: bag, in: 'h1', by: 1 },
      { id: 'h1', item: ring('holding'), in: ON_YOU, by: 1 },
      { id: stackId(rope, 'p1'), item: rope, in: 'p1', by: 1 },
    ])
    expect(applyChange(before, forward, NOW).inventory.toSorted(byId)).toEqual(
      packed.inventory.toSorted(byId),
    )
    const back = applyChange(packed, changeBetween(packed, before)!, NOW)
    expect(back.inventory.toSorted(byId)).toEqual(before.inventory.toSorted(byId))
    // Taking the backpack out of the bag of holding is a move, with the rope still in it.
    const out = { ...packed, inventory: packed.inventory.map((e) => (e.id === 'p1' ? pack : e)) }
    expect(changeBetween(packed, out)).toEqual({ moves: [{ id: 'p1', to: ON_YOU }] })
  })

  it('refuses to take away a container with something in it, or put something nowhere', () => {
    const pack = { ...held(bag), id: 'p1' }
    const packed = { ...before, inventory: [pack, held(rope, false, 'p1')] }
    expect(() =>
      applyChange(packed, { items: [{ id: 'p1', item: bag, in: ON_YOU, by: -1 }] }, NOW),
    ).toThrow(/which the sheet doesn't have/)
    expect(() =>
      applyChange(before, { items: [{ id: 'x', item: rope, in: 'nowhere', by: 1 }] }, NOW),
    ).toThrow(/which the sheet doesn't have/)
    expect(() => applyChange(packed, { moves: [{ id: 'p1', to: 'p1' }] }, NOW)).toThrow(
      /inside itself/,
    )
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
      { attuned: [{ id: stackId(ring('zz'), ON_YOU), attuned: true }] },
      NOW,
    )
    expect(gone.inventory).toEqual(before.inventory)
  })
})

const byKey = (left: InventoryEntry, right: InventoryEntry) =>
  left.item.key.localeCompare(right.item.key)
const byId = (left: { id: string }, right: { id: string }) => left.id.localeCompare(right.id)

describe('bagChangeBetween', () => {
  const none = { cp: 0, sp: 0, gp: 0, pp: 0 }
  const packed = (inventory: InventoryEntry[], coins = none) => ({ inventory, coins })

  it('lists what came in, what left and the coins either way', () => {
    expect(
      bagChangeBetween(
        packed([held(rope)], { ...none, gp: 10 }),
        packed([held(ring('ring_of_protection'))], { ...none, gp: 4, sp: 3 }),
      ),
    ).toEqual({
      items: [
        { item: rope, by: -1 },
        { item: ring('ring_of_protection'), by: 1 },
      ],
      coins: { gp: -6, sp: 3 },
    })
  })

  it('counts one item over every container', () => {
    const pack: InventoryEntry = { ...held(bag), id: 'c-1' }
    expect(
      bagChangeBetween(
        packed([pack, held(rope)]),
        packed([pack, held(rope), { ...held(rope, false, 'c-1'), count: 2 }]),
      ),
    ).toEqual({ items: [{ item: rope, by: 2 }], coins: {} })
  })

  it('is nothing when things only move or are attuned to', () => {
    const pack: InventoryEntry = { ...held(bag), id: 'c-1' }
    expect(
      bagChangeBetween(packed([pack, held(rope)]), packed([pack, held(rope, true, 'c-1')])),
    ).toBeUndefined()
  })
})

describe('applyHoldChange', () => {
  it('uses items up one step at a time, down to none', () => {
    const [pile] = [{ ...held(rope), count: 2 }]
    const use = { items: [{ id: pile.id, item: rope, in: ON_YOU, by: -1 }] }
    const left = applyHoldChange([pile], use)
    expect(left).toEqual([{ ...pile, count: 1 }])
    expect(applyHoldChange(left, use)).toEqual([])
  })

  it('refuses a move of items someone else took first, so none are made from nothing', () => {
    const chest: InventoryEntry = { ...held(bag), id: 'chest' }
    const pile = { ...held(rope), count: 5 }
    const intoChest = {
      items: [
        { id: pile.id, item: rope, in: ON_YOU, by: -5 },
        { id: 'chest/rope', item: rope, in: 'chest', by: 5 },
      ],
    }
    expect(applyHoldChange([chest, pile], intoChest)).toEqual([
      chest,
      { ...pile, id: 'chest/rope', in: 'chest' },
    ])
    expect(() => applyHoldChange([chest], intoChest)).toThrow('5 of 0')
    expect(() => applyHoldChange([chest, { ...pile, count: 4 }], intoChest)).toThrow('5 of 4')
  })
})
