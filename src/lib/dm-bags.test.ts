import { describe, expect, it } from 'vitest'

import {
  applyChange,
  freshSheet,
  ON_YOU,
  stackId,
  type InventoryEntry,
  type ItemRef,
} from '../../convex/model'
import { logLines, type LoggedEntry } from './bag-log'
import { DM_HOLDING, DM_HOLDING_OWNER, loggedEntryOf, shipHolds, storedSides } from './bag-owners'
import {
  addToBag,
  attuneInBag,
  boardColumn,
  changeList,
  changeCoins,
  handCoins,
  deedsFrom,
  deedsText,
  goneAfter,
  handItem,
  idAfterMove,
  itemFactsOf,
  moveInBag,
  placesFor,
  plainRefusal,
  refusalOf,
  removeFromBag,
  setCount,
  undoOf,
  type Deed,
  type Holder,
} from './dm-bags'

const gear = (key: string): ItemRef => ({ ref: 'equipment', key })
const rope = gear('rope')
const torch = gear('torch')
const pack = gear('backpack')
const ring = (key: string): ItemRef => ({ ref: 'magicItem', key })
const crown: ItemRef = { ref: 'item', key: 'crown' }

const facts = itemFactsOf([
  {
    id: 'equipment:rope',
    name: 'Rope',
    type: 'gear',
    attunement: false,
  },
  {
    id: 'equipment:torch',
    name: 'Torch',
    type: 'gear',
    attunement: false,
  },
  {
    id: 'equipment:backpack',
    name: 'Backpack',
    type: 'gear',
    attunement: false,
    container: true,
  },
  {
    id: 'item:crown',
    name: 'Crown',
    type: 'campaign',
    attunement: true,
    unique: true,
  },
  { id: 'magicItem:ring_a', name: 'Ring A', type: 'magic', attunement: true },
])

const held = (item: ItemRef, count = 1, into = ON_YOU, attuned = false): InventoryEntry => ({
  id: stackId(item, into),
  item,
  in: into,
  count,
  attuned,
})
const container = (id: string, into = ON_YOU): InventoryEntry => ({
  id,
  item: pack,
  in: into,
  count: 1,
  attuned: false,
})
const purse = (gp = 0) => ({ cp: 0, sp: 0, gp, pp: 0 })
const holder = (owner: string, inventory: InventoryEntry[] = [], gp = 0): Holder => ({
  owner,
  short: owner === 'auren' ? 'Auren' : 'Devan',
  inventory,
  coins: purse(gp),
})
const sheetOf = (who: Holder) => ({
  ...freshSheet(0),
  owner: who.owner,
  inventory: [...who.inventory],
  coins: { ...who.coins },
})

/** A deed's writes, applied the way the store applies them. */
function done(deed: Deed, ...holders: Holder[]) {
  if ('refused' in deed) throw new Error(`Refused: ${deed.refused}`)
  return holders.map((who) => {
    const write = deed.writes.find((candidate) => candidate.owner === who.owner)
    return {
      ...(write ? applyChange(sheetOf(who), write.change, 0) : sheetOf(who)),
      owner: who.owner,
    }
  })
}
const refused = (deed: Deed) => ('refused' in deed ? deed.refused : undefined)
const newId = () => 'c-new'

describe('the board', () => {
  const inventory = [
    held(rope),
    held(torch, 10),
    container('c1'),
    held(rope, 2, 'c1'),
    container('c2', 'c1'),
    held(ring('ring_a'), 1, 'c2', true),
  ]
  const auren = holder('auren', inventory, 100)
  const owner = { key: 'auren', name: 'Auren', short: 'Auren' }
  it('lays a bag out as the character, then each container with what is in it', () => {
    const column = boardColumn(owner, auren, facts)
    expect(
      column.groups.map((group) => [group.name, group.parent, group.rows.map((row) => row.name)]),
    ).toEqual([
      ['On Auren', undefined, ['Rope', 'Torch']],
      ['Backpack 1', ON_YOU, ['Rope']],
      ['Backpack 2', 'c1', ['Ring A']],
    ])
    expect(column.groups[1]!.container).toMatchObject({ id: 'c1', holds: 3, single: true })
    expect(column.places.map((place) => place.name)).toEqual([
      'On Auren',
      'Backpack 1',
      'Backpack 2',
    ])
  })

  it('says what id an entry has after a move: a stack is named after its place', () => {
    // The crown is a container that was stored under a stack's id; a move keeps that id.
    const bag = holder('auren', [held(torch, 2), { ...held(pack), id: 'c1' }, held(crown)], 0)
    expect(idAfterMove(bag, stackId(torch, ON_YOU), 'c1', false)).toBe(stackId(torch, 'c1'))
    expect(idAfterMove(bag, 'c1', 'c2', true)).toBe('c1')
    expect(idAfterMove(bag, stackId(crown, ON_YOU), 'c1', true)).toBe(stackId(crown, ON_YOU))
    expect(idAfterMove(bag, 'gone', 'c1', false)).toBe('gone')
  })

  it('says whether a change leaves a bag without an entry', () => {
    const bag = holder('auren', [held(torch, 2)], 0)
    const id = stackId(torch, ON_YOU)
    const take = (by: number) => [
      { owner: 'auren', change: { items: [{ id, item: torch, in: ON_YOU, by }] }, undo: {} },
    ]
    expect(goneAfter(take(-2), [bag], 'auren', id)).toBe(true)
    expect(goneAfter(take(-1), [bag], 'auren', id)).toBe(false)
    expect(goneAfter(take(-2), [bag], 'devan', id)).toBe(true)
    expect(goneAfter([], [bag], 'auren', id)).toBe(false)
  })

  it('keeps Undo’s list as text and reads back only a list of its own version and shape', () => {
    const deed = {
      writes: [{ owner: 'auren', change: { coins: { gp: 1 } }, undo: { coins: { gp: -1 } } }],
      said: 'Gave Auren 1 gp.',
      logged: ['log1', null],
      pick: { before: 'auren|a', after: 'auren|b' },
    }
    expect(deedsFrom(deedsText([deed]))).toEqual([deed])
    expect(deedsFrom(deedsText(Array.from({ length: 40 }, () => deed)))).toHaveLength(30)
    expect(deedsFrom(null)).toEqual([])
    expect(deedsFrom('not json')).toEqual([])
    // An older page's plain list, another version, and an entry of another shape.
    expect(deedsFrom(JSON.stringify([deed]))).toEqual([])
    expect(deedsFrom(JSON.stringify({ version: 0, deeds: [deed] }))).toEqual([])
    expect(deedsFrom(JSON.stringify({ version: 1, deeds: [deed, { said: 'old shape' }] }))).toEqual(
      [],
    )
  })

  it('narrows to a name', () => {
    const found = boardColumn(owner, auren, facts, { find: 'ro' })
    expect(found.groups.map((group) => group.rows.map((row) => row.name))).toEqual([
      ['Rope'],
      ['Rope'],
    ])
  })

  it('leaves out a container that only holds a match', () => {
    const found = boardColumn(owner, auren, facts, { find: 'ring' })
    expect(found.groups).toMatchObject([
      { id: 'c2', name: 'Backpack 2', rows: [{ name: 'Ring A' }] },
    ])
    expect(found.groups[0]!.container).toBeUndefined()
    const packs = boardColumn(owner, auren, facts, { find: 'backp' })
    expect(packs.groups.map((group) => group.container?.id)).toEqual(['c1', 'c2'])
  })

  it('names an item the list doesn’t know by its key, and still sees its container', () => {
    const column = boardColumn(owner, auren, itemFactsOf(undefined))
    expect(column.groups.map((group) => group.name)).toEqual([
      'On Auren',
      'backpack 1',
      'backpack 2',
    ])
  })

  it('offers every place but where an entry is, itself and its own contents', () => {
    const column = boardColumn(owner, auren, facts)
    expect(placesFor(auren, column, 'c1').map((place) => place.id)).toEqual([])
    expect(placesFor(auren, column, 'c2').map((place) => place.id)).toEqual([ON_YOU])
    expect(placesFor(auren, column, stackId(rope, ON_YOU)).map((place) => place.id)).toEqual([
      'c1',
      'c2',
    ])
  })
})

describe('what the DM does to a bag', () => {
  it('adds an item on the character, a container as its own entry, a unique one once', () => {
    const auren = holder('auren', [held(rope), held(crown)])
    const [more] = done(
      addToBag(auren, 'equipment:rope', facts('equipment:rope'), ON_YOU, newId),
      auren,
    )
    expect(more!.inventory).toContainEqual(held(rope, 2))
    const [packed] = done(
      addToBag(auren, 'equipment:backpack', facts('equipment:backpack'), ON_YOU, newId),
      auren,
    )
    expect(packed!.inventory).toContainEqual(container('c-new'))
    expect(refused(addToBag(auren, 'item:crown', facts('item:crown'), ON_YOU, newId))).toBe(
      'Auren already has Crown, and there is only one.',
    )
  })

  it('sets an exact count; 0 removes; a unique item stays one', () => {
    const auren = holder('auren', [held(torch, 10), held(crown)])
    const id = stackId(torch, ON_YOU)
    expect(
      done(setCount(auren, id, 3, facts('equipment:torch')), auren)[0]!.inventory,
    ).toContainEqual(held(torch, 3))
    expect(done(setCount(auren, id, 0, facts('equipment:torch')), auren)[0]!.inventory).toEqual([
      held(crown),
    ])
    expect(refused(setCount(auren, stackId(crown, ON_YOU), 2, facts('item:crown')))).toBe(
      'There is only one Crown.',
    )
    expect(refused(setCount(auren, id, 10, facts('equipment:torch')))).toBe('That changes nothing.')
  })

  it('removes a container with its contents, or keeps them on the character', () => {
    const inventory = [
      container('c1'),
      held(rope, 2, 'c1'),
      container('c2', 'c1'),
      held(torch, 4, 'c2'),
      held(rope),
    ]
    const auren = holder('auren', inventory)
    const kind = facts('equipment:backpack')
    const gone = removeFromBag(auren, 'c1', kind, 'remove')
    expect(done(gone, auren)[0]!.inventory).toEqual([held(rope)])
    expect('said' in gone && gone.said).toBe(
      'Removed Backpack from Auren, with the 3 things in it.',
    )
    const kept = done(removeFromBag(auren, 'c1', kind, 'keep'), auren)[0]!.inventory
    expect(kept).toHaveLength(3)
    expect(kept).toEqual(
      expect.arrayContaining([held(rope, 3), container('c2'), held(torch, 4, 'c2')]),
    )
  })

  it('reads a typed coin amount as a new amount or a signed step', () => {
    const auren = holder('auren', [], 100)
    const gp = (typed: string) => done(changeCoins(auren, 'gp', typed), auren)[0]!.coins.gp
    expect(gp('120')).toBe(120)
    expect(gp('+50')).toBe(150)
    expect(gp('-20')).toBe(80)
    expect(gp('1,250')).toBe(1250)
    expect(refused(changeCoins(auren, 'gp', '-101'))).toBe('Auren has only 100 gp.')
    expect(refused(changeCoins(auren, 'gp', 'lots'))).toMatch(/Type a whole number/)
    const deed = changeCoins(auren, 'gp', '+50')
    expect('said' in deed && deed.said).toBe('Auren now has 150 gp (+50).')
  })

  it('moves a stack into a container, joining what is there', () => {
    const auren = holder('auren', [held(rope), container('c1'), held(rope, 2, 'c1')])
    const moved = moveInBag(
      auren,
      stackId(rope, ON_YOU),
      { id: 'c1', name: 'Backpack' },
      facts('equipment:rope'),
    )
    expect(done(moved, auren)[0]!.inventory).toEqual([container('c1'), held(rope, 3, 'c1')])
    // Moving is no change to what the bag holds, so the log stays silent.
    expect('writes' in moved && moved.writes[0]!.change.coins).toBeUndefined()
  })

  it('moves part of a stack into a container and leaves the rest', () => {
    const auren = holder('auren', [held(torch, 10), container('c1'), held(torch, 1, 'c1')])
    const moved = moveInBag(
      auren,
      stackId(torch, ON_YOU),
      { id: 'c1', name: 'Backpack' },
      facts('equipment:torch'),
      2,
    )
    expect('writes' in moved && moved.said).toBe('Moved 2 of Auren’s Torch into Backpack.')
    const after = done(moved, auren)[0]!.inventory
    expect(after.find((entry) => entry.id === stackId(torch, ON_YOU))?.count).toBe(8)
    expect(after.find((entry) => entry.id === stackId(torch, 'c1'))?.count).toBe(3)
    expect(refusalOf('writes' in moved ? moved.writes : [], [auren])).toBeUndefined()
    // Part of a stack dropped where it already is changes nothing, and is not logged.
    const inPack = holder('auren', [container('c1'), held(torch, 5, 'c1')])
    expect(
      refused(
        moveInBag(
          inPack,
          stackId(torch, 'c1'),
          { id: 'c1', name: 'Backpack' },
          facts('equipment:torch'),
          2,
        ),
      ),
    ).toBe('That changes nothing.')
    // Into a place with none of it yet, a new stack starts there.
    const fresh = holder('auren', [held(torch, 10), container('c1')])
    const started = done(
      moveInBag(
        fresh,
        stackId(torch, ON_YOU),
        { id: 'c1', name: 'Backpack' },
        facts('equipment:torch'),
        4,
      ),
      fresh,
    )[0]!.inventory
    expect(started.find((entry) => entry.id === stackId(torch, 'c1'))?.count).toBe(4)
    expect(started.find((entry) => entry.id === stackId(torch, ON_YOU))?.count).toBe(6)
  })

  it('attunes up to three items, and says so in plain words past that', () => {
    const rings = ['a', 'b', 'c'].map((key) => held(ring(`ring_${key}`), 1, ON_YOU, true))
    const auren = holder('auren', [...rings, held(crown)])
    expect(refused(attuneInBag(auren, stackId(crown, ON_YOU), true, facts('item:crown')))).toBe(
      'Auren is attuned to 3 items already. End one first.',
    )
    const ended = done(attuneInBag(auren, rings[0]!.id, false, facts('magicItem:ring_a')), auren)
    expect(ended[0]!.inventory.filter((entry) => entry.attuned)).toHaveLength(2)
  })

  it('hands part of a stack, or a container with its contents, to another PC', () => {
    const auren = holder('auren', [held(torch, 10), container('c1'), held(rope, 2, 'c1')])
    const devan = holder('devan', [held(torch, 1)])
    const deed = handItem(auren, devan, stackId(torch, ON_YOU), 4, facts('equipment:torch'))
    const [from, to] = done(deed, auren, devan)
    expect(from!.inventory).toContainEqual(held(torch, 6))
    expect(to!.inventory).toEqual([held(torch, 5)])
    expect('writes' in deed && deed.writes.map((write) => write.other)).toEqual(['devan', 'auren'])
    expect('said' in deed && deed.said).toBe('Handed 4 Torch from Auren to Devan.')
    const [emptied, given] = done(
      handItem(auren, devan, 'c1', 1, facts('equipment:backpack')),
      auren,
      devan,
    )
    expect(emptied!.inventory).toEqual([held(torch, 10)])
    expect(given!.inventory).toEqual([held(torch, 1), container('c1'), held(rope, 2, 'c1')])
    expect(
      refused(handItem(auren, devan, stackId(torch, ON_YOU), 11, facts('equipment:torch'))),
    ).toBe('Auren has 10 to hand over.')
  })

  it('never hands a second unique item to someone who has one', () => {
    const auren = holder('auren', [held(crown)])
    const devan = holder('devan', [held(crown)])
    expect(refused(handItem(auren, devan, stackId(crown, ON_YOU), 1, facts('item:crown')))).toBe(
      'Devan already has Crown, and there is only one.',
    )
  })

  it('hands coins over, never more than there are', () => {
    const auren = holder('auren', [], 30)
    const devan = holder('devan', [], 1)
    const [from, to] = done(handCoins(auren, devan, 'gp', '20'), auren, devan)
    expect([from!.coins.gp, to!.coins.gp]).toEqual([10, 21])
    expect(refused(handCoins(auren, devan, 'gp', '31'))).toBe('Auren has only 30 gp.')
  })

  it('undoes any deed with the opposite writes', () => {
    const auren = holder('auren', [container('c1'), held(rope, 2, 'c1'), held(torch, 3)], 5)
    const devan = holder('devan')
    for (const deed of [
      removeFromBag(auren, 'c1', facts('equipment:backpack'), 'keep'),
      handItem(auren, devan, 'c1', 1, facts('equipment:backpack')),
      changeCoins(auren, 'gp', '0'),
      setCount(auren, stackId(torch, ON_YOU), 0, facts('equipment:torch')),
    ]) {
      if ('refused' in deed) throw new Error(deed.refused)
      const sheets = done(deed, auren, devan)
      const back = undoOf(deed.writes, ['log-1'])
      expect(back[0]!.undoes).toBe('log-1')
      const restored = sheets.map((sheet) => {
        const write = back.find((candidate) => candidate.owner === sheet.owner)
        return write ? applyChange(sheet, write.change, 0) : sheet
      })
      expect(restored[0]!.inventory).toEqual(expect.arrayContaining([...auren.inventory]))
      expect(restored[0]!.inventory).toHaveLength(auren.inventory.length)
      expect(restored[0]!.coins).toEqual(auren.coins)
      expect(restored[1]!.inventory).toEqual([])
    }
  })

  it('says in plain words why the store would refuse a write', () => {
    const rings = ['a', 'b', 'c'].map((key) => held(ring(`ring_${key}`), 1, ON_YOU, true))
    const sheet = { ...holder('auren'), inventory: [...rings, held(crown)] }
    const attune = { attuned: [{ id: stackId(crown, ON_YOU), attuned: true }] }
    expect(refusalOf([{ owner: 'auren', change: attune, undo: {} }], [sheet])).toBe(
      'Only 3 items can be attuned at once. End one first.',
    )
    expect(refusalOf([{ owner: 'nobody', change: {}, undo: {} }], [sheet])).toBe(
      'That character has no sheet yet.',
    )
    expect(
      refusalOf([{ owner: 'auren', change: { coins: { gp: 1 } }, undo: {} }], [sheet]),
    ).toBeUndefined()
    // A hand-over of more than the giver still has would make goods out of nothing.
    const give = { items: [{ id: stackId(torch, ON_YOU), item: torch, in: ON_YOU, by: -10 }] }
    const four = { ...sheet, inventory: [held(torch, 4)] }
    expect(refusalOf([{ owner: 'auren', other: 'devan', change: give, undo: {} }], [four])).toBe(
      'There are only 4 to move.',
    )
    expect(refusalOf([{ owner: 'auren', change: give, undo: {} }], [four])).toBeUndefined()
    // So would a move inside one bag: the take stops at 4 while the other place still gets 10.
    const move = {
      items: [...give.items, { id: stackId(torch, 'c1'), item: torch, in: 'c1', by: 10 }],
    }
    expect(refusalOf([{ owner: 'auren', change: move, undo: {} }], [four])).toBe(
      'There are only 4 to move.',
    )
    const pay = { coins: { gp: -(sheet.coins.gp + 1) } }
    expect(refusalOf([{ owner: 'auren', other: 'devan', change: pay, undo: {} }], [sheet])).toBe(
      'They no longer have that many coins.',
    )
    expect(plainRefusal('x is inside itself')).toBe('A container can’t go inside itself.')
    expect(plainRefusal('something new')).toBe(
      'The store refused that change. Nothing was changed.',
    )
  })
})

describe('a ship’s hold', () => {
  const ship = { key: 'vehicle:little_purple', name: 'Little Purple', short: 'Little Purple' }
  const hold = (inventory: InventoryEntry[]): Holder => ({
    owner: ship.key,
    short: ship.short,
    inventory,
    coins: purse(),
  })

  it('shows no purse and offers nobody to attune', () => {
    const column = boardColumn({ ...ship, ship: true }, hold([held(crown)]), facts)
    expect(column.coins).toEqual([])
    expect(column.groups[0]).toMatchObject({
      name: 'Loose in the hold',
      rows: [{ attunes: false }],
    })
  })

  it('hands some of a stack to a PC, each side naming the other', () => {
    const aboard = hold([held(torch, 60)])
    const deed = handItem(
      aboard,
      holder('auren'),
      stackId(torch, ON_YOU),
      2,
      facts('equipment:torch'),
    )
    if ('refused' in deed) throw new Error(deed.refused)
    expect(deed.said).toBe('Handed 2 Torch from Little Purple to Auren.')
    expect(deed.writes.map(storedSides)).toEqual([
      { vehicle: 'little_purple', other: 'auren' },
      { pc: 'auren', otherVehicle: 'little_purple' },
    ])
  })

  it('reads the two stored entries of a hand-over as one line', () => {
    const base = { at: 5, source: 'player' as const, coins: {} }
    const lines = logLines(
      [
        {
          ...base,
          _id: 'a',
          vehicle: 'little_purple',
          other: 'auren',
          items: [{ item: torch, by: -2 }],
        },
        {
          ...base,
          _id: 'b',
          pc: 'auren',
          otherVehicle: 'little_purple',
          items: [{ item: torch, by: 2 }],
        },
      ].map((entry) => loggedEntryOf(entry as Parameters<typeof loggedEntryOf>[0])),
    )
    expect(lines).toMatchObject([{ owner: ship.key, to: 'auren', items: [{ item: torch, by: 2 }] }])
  })
})

describe('handing into a container', () => {
  it('puts a stack straight into the taker’s container, beside what is on them', () => {
    const auren = holder('auren', [held(rope, 3)])
    const devan = holder('devan', [held(rope, 1), container('c9')])
    const deed = handItem(auren, devan, stackId(rope, ON_YOU), 2, facts('equipment:rope'), {
      id: 'c9',
      name: 'Backpack',
    })
    if ('refused' in deed) throw new Error(deed.refused)
    expect(deed.said).toBe('Handed 2 Rope from Auren to Devan, into Backpack.')
    const [left, got] = done(deed, auren, devan)
    expect(left!.inventory).toEqual([held(rope, 1)])
    expect(got!.inventory).toEqual([held(rope, 1), container('c9'), held(rope, 2, 'c9')])
  })

  it('puts a container there with what is in it', () => {
    const auren = holder('auren', [container('c1'), held(torch, 5, 'c1')])
    const devan = holder('devan', [container('c9')])
    const deed = handItem(auren, devan, 'c1', 1, facts('equipment:backpack'), {
      id: 'c9',
      name: 'Backpack',
    })
    if ('refused' in deed) throw new Error(deed.refused)
    const [, got] = done(deed, auren, devan)
    expect(got!.inventory).toEqual([container('c9'), container('c1', 'c9'), held(torch, 5, 'c1')])
  })
})

describe('two containers of one name', () => {
  it('go by a number each, in headings and places', () => {
    const owner = { key: 'auren', name: 'Auren', short: 'Auren' }
    const auren = holder('auren', [container('c1'), container('c2'), held(rope, 2, 'c2')])
    const column = boardColumn(owner, auren, facts)
    expect(column.groups.map((group) => [group.name, group.container?.name])).toEqual([
      ['On Auren', undefined],
      ['Backpack 1', 'Backpack 1'],
      ['Backpack 2', 'Backpack 2'],
    ])
    expect(column.places.map((place) => place.name)).toEqual([
      'On Auren',
      'Backpack 1',
      'Backpack 2',
    ])
  })
})

describe('a full container', () => {
  it('is handed over with what is in it, and says so', () => {
    const auren = holder('auren', [container('c1'), held(rope, 2, 'c1'), held(torch, 5, 'c1')])
    const swift = holder('swift')
    const deed = handItem(auren, swift, 'c1', 1, facts('equipment:backpack'))
    if ('refused' in deed) throw new Error(deed.refused)
    expect(deed.said).toBe(
      `Handed Backpack from ${auren.short} to ${swift.short}, with the 2 things in it.`,
    )
    const [left, got] = done(deed, auren, swift)
    expect(left!.inventory).toEqual([])
    expect(got!.inventory).toHaveLength(3)
  })
})

describe('the DM’s holding area', () => {
  const area = (inventory: InventoryEntry[] = []): Holder => ({
    owner: DM_HOLDING,
    short: DM_HOLDING_OWNER.short,
    inventory,
    coins: purse(),
  })
  const names = { auren: 'Auren', [DM_HOLDING]: DM_HOLDING_OWNER.short }

  it('takes part of a stack out of a bag and hands it on, each to undo', () => {
    const auren = holder('auren', [held(torch, 10)])
    const taken = handItem(auren, area(), stackId(torch, ON_YOU), 4, facts('equipment:torch'))
    if ('refused' in taken) throw new Error(taken.refused)
    expect(taken.said).toBe('Handed 4 Torch from Auren to your holding area.')
    expect(taken.writes.map(storedSides)).toEqual([
      { pc: 'auren', otherVehicle: 'dm_holding' },
      { vehicle: 'dm_holding', other: 'auren' },
    ])
    const [left, waiting] = done(taken, auren, area())
    expect(left!.inventory).toMatchObject([{ count: 6 }])
    expect(waiting!.inventory).toMatchObject([{ count: 4 }])

    const swift = holder('swift')
    const given = handItem(
      { ...area(), inventory: waiting!.inventory },
      swift,
      stackId(torch, ON_YOU),
      4,
      facts('equipment:torch'),
    )
    const [emptied, got] = done(given, { ...area(), inventory: waiting!.inventory }, swift)
    expect(emptied!.inventory).toEqual([])
    expect(got!.inventory).toMatchObject([{ count: 4 }])
  })

  it('is no ship’s hold to anything that lists the holds', () => {
    expect(
      shipHolds([{ vehicle: 'little_purple' }, { vehicle: 'dm_holding' }]).map(
        (hold) => hold.vehicle,
      ),
    ).toEqual(['little_purple'])
  })

  it('logs its moves as the DM’s, in plain words, hidden with the rest of the DM’s', () => {
    const base = { at: 5, source: 'dm' as const, coins: {} }
    const lines = logLines(
      [
        {
          ...base,
          _id: 'a',
          pc: 'auren',
          otherVehicle: 'dm_holding',
          items: [{ item: torch, by: -4 }],
        },
        {
          ...base,
          _id: 'b',
          vehicle: 'dm_holding',
          other: 'auren',
          items: [{ item: torch, by: 4 }],
        },
        { ...base, _id: 'c', at: 6, vehicle: 'dm_holding', items: [{ item: torch, by: -4 }] },
      ].map((entry) => loggedEntryOf(entry as Parameters<typeof loggedEntryOf>[0])),
    )
    expect(changeList(lines, lines, names, facts, false).entries).toEqual([])
    const all = changeList(lines, lines, names, facts, true)
    expect(
      all.entries.map((entry) => entry.kind === 'row' && `${entry.row.whose}: ${entry.row.text}`),
    ).toEqual(['Your holding area: −4 Torch', 'Auren to your holding area: 4 Torch'])
  })
})

describe('the changes list', () => {
  const names = { auren: 'Auren', swift: 'Swift' }
  const entry = (fields: Partial<LoggedEntry> & { _id: string; owner: string }): LoggedEntry => ({
    at: 1,
    source: 'player',
    items: [],
    coins: {},
    ...fields,
  })
  it('names whose code made a change, and says so when they took one back', () => {
    const lines = logLines([
      entry({ _id: 'a', owner: 'auren', person: 'Niek', items: [{ item: rope, by: 1 }] }),
      entry({
        _id: 'b',
        owner: 'auren',
        at: 2,
        source: 'dm',
        person: 'Norbert',
        undoes: 'a',
        items: [{ item: rope, by: -1 }],
      }),
      entry({ _id: 'c', owner: 'swift', at: 3, items: [{ item: rope, by: 1 }] }),
    ])
    const list = changeList(lines, lines, names, facts, false)
    expect(list.entries.map((row) => row.kind === 'row' && row.row.who)).toEqual(['Player', 'Niek'])
    expect(lines.find((line) => line.undoes)?.person).toBe('Norbert')
  })

  const log = [
    // What Auren's bag held when recording began.
    entry({
      _id: 'first',
      owner: 'auren',
      at: 1,
      items: [
        { item: rope, by: 1 },
        { item: torch, by: 10 },
      ],
    }),
    entry({
      _id: 'two',
      owner: 'auren',
      at: 2,
      items: [{ item: crown, by: 1 }],
      coins: { gp: 5 },
    }),
    entry({ _id: 'dm', owner: 'auren', at: 3, source: 'dm', items: [{ item: rope, by: 2 }] }),
    entry({
      _id: 'dm-undo',
      owner: 'auren',
      at: 4,
      source: 'dm',
      items: [{ item: rope, by: -2 }],
      undoes: 'dm',
    }),
    entry({ _id: 'give', owner: 'auren', at: 5, items: [{ item: torch, by: -3 }], other: 'swift' }),
    entry({ _id: 'take', owner: 'swift', at: 5, items: [{ item: torch, by: 3 }], other: 'auren' }),
    entry({
      _id: 'back',
      owner: 'auren',
      at: 6,
      source: 'dm',
      items: [{ item: crown, by: -1 }],
      undoes: 'two#item:crown',
    }),
  ]
  const lines = logLines(log)
  const texts = (list: ReturnType<typeof changeList>) =>
    list.entries.map((entry) =>
      entry.kind === 'row'
        ? `${entry.row.who}: ${entry.row.text}${entry.row.takenBack ? ' (back)' : ''}`
        : `${entry.bulk.first ? 'first' : 'bulk'} ${entry.bulk.rows.length}`,
    )

  it('lists what players did, one row for each thing, the first recording folded', () => {
    const list = changeList(lines, lines, names, facts, false)
    expect(texts(list)).toEqual([
      'Player: 3 Torch',
      'Player: +1 Crown (back)',
      'Player: +5 gp',
      'first 2',
    ])
    expect(list.entries[0]).toMatchObject({ row: { whose: 'Auren to Swift', tone: 'moved' } })
    expect(Object.fromEntries(list.counts)).toEqual({ auren: 2, swift: 1 })
    expect(list.undone).toBe(0)
  })

  it('adds the DM’s changes on request, without what the DM undid again', () => {
    const list = changeList(lines, lines, names, facts, true)
    expect(texts(list)).toEqual([
      'DM took back: −1 Crown',
      'Player: 3 Torch',
      'Player: +1 Crown (back)',
      'Player: +5 gp',
      'first 2',
    ])
    expect(list.undone).toBe(2)
  })
})
