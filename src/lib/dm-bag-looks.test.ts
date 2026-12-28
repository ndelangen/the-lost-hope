import { describe, expect, it } from 'vitest'

import { stackId } from '../../convex/model'
import {
  bagKind,
  bagTiles,
  buildCatalogueLooks,
  itemLooks,
  nowBag,
  tilesByKind,
  tilesIn,
} from './dm-bag-looks'
import type { BoardGroup, BoardRow } from './dm-bags'
import { buildPlayCatalogue } from './play-pack-build'

/** The campaign's real catalogue, built once for the tests that read it. */
const realCatalogue = buildPlayCatalogue()

const built = buildCatalogueLooks({
  entries: [
    { id: 'item:crown', category: 'Wondrous Item' },
    { id: 'item:mop', category: 'Adventuring Gear' },
    { id: 'item:cloak', category: 'Wondrous Item' },
    { id: 'item:chest', category: 'Adventuring Gear' },
    { id: 'equipment:shield', category: 'Armor' },
    { id: 'equipment:bread', category: 'Food and Drink' },
    { id: 'equipment:backpack', category: 'Adventuring Gear' },
    { id: 'equipment:chest', category: 'Adventuring Gear' },
  ],
  items: {
    crown: { avatar: '/crown.jpg' },
    mop: { icon: 'gi/GiBroom' },
    cloak: { library: { ref: 'magicItem', key: 'cloak_of_protection' } },
    chest: { library: { ref: 'equipment', key: 'chest' } },
  },
  library: [
    {
      art: [{ file: '/assets/library/items/shield.webp' }],
      printings: [{ typed: { equipment: { ref: 'equipment', key: 'shield' } } }, {}],
    },
    { printings: [{ typed: { equipment: { ref: 'equipment', key: 'bread' } } }] },
    {
      art: [{ file: '/assets/library/items/cloak.webp' }],
      printings: [{ typed: { magicItem: { ref: 'magicItem', key: 'cloak_of_protection' } } }],
    },
    {
      art: [{ file: '/assets/library/items/lost.webp' }],
      printings: [{ typed: { equipment: { ref: 'equipment', key: 'backpack' } } }],
    },
  ],
  worth: new Map([
    ['equipment:shield', { price: '10 gp', weight: 6 }],
    ['equipment:chest', { price: '5 gp', weight: 25 }],
  ]),
  // The crown was resized to more widths than a slot needs; nobody resized the lost picture.
  sized: (source) =>
    source === '/crown.jpg'
      ? { base: 'https://media/crown', widths: [32, 64, 128, 256, 512] }
      : source.endsWith('lost.webp')
        ? undefined
        : { base: `https://media${source}`, widths: [32, 64, 128, 256] },
})

const looks = itemLooks(
  [
    { id: 'item:crown', name: 'Crown', type: 'campaign', unique: true },
    { id: 'item:mop', name: 'Mop', type: 'campaign' },
    { id: 'item:cloak', name: 'Cloak', type: 'campaign', unique: true },
    { id: 'equipment:shield', name: 'Shield', type: 'gear' },
    { id: 'equipment:bread', name: 'Bread', type: 'gear' },
    { id: 'equipment:backpack', name: 'Backpack', type: 'gear' },
    { id: 'magicItem:potion', name: 'Potion of Healing', type: 'magic' },
    { id: 'equipment:javelin', name: 'Javelin', type: 'gear' },
  ],
  built,
)

const row = (id: string, item: string, count = 1): BoardRow => ({
  id,
  item,
  name: item.slice(item.indexOf(':') + 1),
  count,
  attuned: false,
  attunes: false,
  single: false,
  container: false,
  holds: 0,
})
const loose = (rows: BoardRow[]): BoardGroup => ({ id: 'on-you', name: 'On them', rows })

describe('buildCatalogueLooks', () => {
  it('lists each item’s category, its own picture or its library entry’s, and what it is worth', () => {
    expect(built.widths).toEqual([[32, 64, 128, 256]])
    expect(built.items).toEqual({
      'item:crown': { category: 'Wondrous Item', picture: ['https://media/crown', 0] },
      'item:mop': { category: 'Adventuring Gear', icon: 'gi/GiBroom' },
      'item:cloak': {
        category: 'Wondrous Item',
        picture: ['https://media/assets/library/items/cloak.webp', 0],
      },
      // A campaign item costs and weighs what its library entry does.
      'item:chest': { category: 'Adventuring Gear', price: '5 gp', weight: 25 },
      'equipment:shield': {
        category: 'Armor',
        picture: ['https://media/assets/library/items/shield.webp', 0],
        price: '10 gp',
        weight: 6,
      },
      'equipment:bread': { category: 'Food and Drink' },
      // A picture without resized copies is left out: the slot draws a stand-in.
      'equipment:backpack': { category: 'Adventuring Gear' },
      'equipment:chest': { category: 'Adventuring Gear', price: '5 gp', weight: 25 },
    })
  })
})

describe('itemLooks', () => {
  it('reads a picture and a kind from the looks file', () => {
    const widths = [32, 64, 128, 256]
    expect(looks('item:crown')).toEqual({
      kind: 'special',
      picture: { base: 'https://media/crown', widths },
    })
    expect(looks('item:mop')).toEqual({ kind: 'gear', icon: 'gi/GiBroom' })
    expect(looks('equipment:shield')).toEqual({
      kind: 'arms',
      picture: { base: 'https://media/assets/library/items/shield.webp', widths },
    })
    expect(looks('equipment:bread')).toEqual({ kind: 'food' })
    expect(looks('equipment:unknown')).toEqual({ kind: 'gear' })
  })

  it('gives an unpainted flask or spear a stand-in of its own', () => {
    expect(looks('magicItem:potion')).toEqual({ kind: 'special', standIn: 'flask' })
    expect(looks('equipment:javelin')).toEqual({ kind: 'gear', standIn: 'spear' })
  })

  it('files everything as it can before the looks file is here', () => {
    const early = itemLooks([{ id: 'equipment:shield', name: 'Shield', type: 'gear' }], undefined)
    expect(early('equipment:shield')).toEqual({ kind: 'gear' })
  })
})

describe('the looks file of the real catalogue', () => {
  it('names every item of the catalogue and leaves the category out of the players’ list', async () => {
    const { catalogue, looks: real } = await realCatalogue
    expect(Object.keys(real.items).toSorted()).toEqual(
      catalogue.map((entry) => entry.id).toSorted(),
    )
    expect(catalogue.some((entry) => 'category' in entry)).toBe(false)
    expect(real.items['equipment:longsword']).toMatchObject({ category: 'Weapon', price: '15 gp' })
    const painted = Object.values(real.items).filter((item) => item.picture)
    expect(painted.length).toBeGreaterThan(100)
    for (const { picture } of painted) expect(real.widths[picture![1]]).toContain(128)
  })
})

describe('bagKind', () => {
  it('files the campaign’s real items by what they are, not by the shop that sells them', async () => {
    const { catalogue, looks: real } = await realCatalogue
    const kind = (id: string) =>
      bagKind(
        catalogue.find((entry) => entry.id === id),
        real.items[id]?.category,
      )
    expect({
      bolts: kind('equipment:bolts_20'),
      hammer: kind('equipment:hammer'),
      shovel: kind('equipment:shovel'),
      rations: kind('equipment:rations'),
      cannonball: kind('item:cannonball'),
      thievesTools: kind('equipment:thieves_tools'),
      longsword: kind('equipment:longsword'),
      waterCask: kind('item:water_cask'),
    }).toEqual({
      bolts: 'ammunition',
      hammer: 'gear',
      shovel: 'gear',
      rations: 'food',
      cannonball: 'ammunition',
      thievesTools: 'tools',
      longsword: 'arms',
      waterCask: 'food',
    })
  })

  it('files a magic item and a one-of-a-kind campaign item as special, whatever its category', () => {
    expect(bagKind({ id: 'magicItem:sword', type: 'magic' }, 'Weapon')).toBe('special')
    expect(bagKind({ id: 'item:plate', type: 'campaign', unique: true }, 'Armor')).toBe('special')
    expect(bagKind({ id: 'item:shot', type: 'campaign' }, 'Ammunition')).toBe('ammunition')
  })
})

describe('a bag’s tiles', () => {
  const pack = { ...row('pack-1', 'equipment:backpack'), container: true }
  const pouch = { ...row('pouch-1', 'equipment:backpack'), container: true }
  const column = {
    groups: [
      loose([row('a', 'item:crown'), row('b', 'equipment:shield')]),
      {
        id: 'pack-1',
        name: 'backpack',
        container: pack,
        parent: 'on-you',
        rows: [row('c', 'equipment:bread')],
      },
      {
        id: 'pouch-1',
        name: 'pouch',
        container: pouch,
        parent: 'pack-1',
        inside: 'backpack',
        rows: [],
      },
    ],
  }
  const tiles = bagTiles(column, looks)

  it('says where each entry sits, a container in the place around it', () => {
    expect(tiles.map((tile) => [tile.id, tile.place, tile.inside])).toEqual([
      ['a', 'on-you', undefined],
      ['b', 'on-you', undefined],
      ['pack-1', 'on-you', undefined],
      ['c', 'pack-1', 'backpack'],
      ['pouch-1', 'pack-1', 'backpack'],
    ])
  })

  it('groups them by the place they are in, containers first', () => {
    expect(tilesIn(tiles, 'on-you').map((tile) => tile.id)).toEqual(['pack-1', 'a', 'b'])
    expect(tilesIn(tiles, 'pack-1').map((tile) => tile.id)).toEqual(['pouch-1', 'c'])
    expect(tilesIn(tiles, 'pouch-1')).toEqual([])
  })

  it('groups them by kind, wherever they are', () => {
    expect(
      tilesByKind(tiles).map(({ kind, tiles: of }) => [kind, of.map((tile) => tile.id)]),
    ).toEqual([
      ['special', ['a']],
      ['arms', ['b']],
      ['gear', ['pack-1', 'pouch-1']],
      ['food', ['c']],
    ])
  })

  it('still says where a match is when a find left its container out', () => {
    const found = bagTiles(
      { groups: [{ id: 'pack-1', name: 'backpack', rows: [row('c', 'equipment:bread')] }] },
      looks,
    )
    expect(found).toMatchObject([{ id: 'c', place: 'pack-1', inside: 'backpack' }])
  })
})

describe('nowBag', () => {
  const facts = (id: string) => ({
    name: id,
    ...(id === 'equipment:backpack' ? { container: true } : {}),
  })
  const auren = { key: 'auren', name: 'Auren Vale', short: 'Auren' }
  const entry = (id: string, ref: 'item' | 'equipment', key: string, into = 'on-you') => ({
    // A stack is named after its item and place; a container has an id of its own.
    id: id === 'pack-1' ? id : stackId({ ref, key }, into),
    item: { ref, key },
    in: into,
    count: 1,
    attuned: false,
  })

  it('says a character without a sheet has no bag', () => {
    expect(nowBag(auren, undefined, facts, looks)).toEqual({
      owner: 'auren',
      name: 'Auren',
      ship: false,
      missing: true,
      coins: [],
      tiles: [],
      places: [],
    })
  })

  it('shows a stored bag with its containers, narrowed to a find', () => {
    const held = {
      owner: 'auren',
      short: 'Auren',
      coins: { cp: 0, sp: 0, gp: 7, pp: 0 },
      inventory: [
        entry('a', 'item', 'crown'),
        entry('pack-1', 'equipment', 'backpack'),
        entry('b', 'equipment', 'bread', 'pack-1'),
      ],
    }
    const bag = nowBag(auren, held, facts, looks)
    expect(bag.missing).toBe(false)
    expect(bag.coins.find(({ coin }) => coin === 'gp')?.amount).toBe(7)
    expect(bag.places).toEqual([{ id: 'pack-1', name: 'equipment:backpack', parent: 'on-you' }])
    expect(bag.tiles.map((tile) => [tile.item, tile.place, tile.holds])).toEqual([
      ['item:crown', 'on-you', 0],
      ['equipment:backpack', 'on-you', 1],
      ['equipment:bread', 'pack-1', 0],
    ])
    const found = nowBag(auren, held, facts, looks, 'bread')
    expect(found.tiles.map((tile) => tile.item)).toEqual(['equipment:bread'])
    expect(found.places.map((place) => place.id)).toEqual(['pack-1'])
  })
})
