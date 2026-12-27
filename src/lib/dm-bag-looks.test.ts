import { describe, expect, it } from 'vitest'

import { stackId } from '../../convex/model'
import { bagKind, bagTiles, itemLooks, nowBag, tilesByKind, tilesIn } from './dm-bag-looks'
import type { BoardGroup, BoardRow } from './dm-bags'
import { buildPlayCatalogue } from './play-pack-build'

const looks = itemLooks({
  catalogue: [
    { id: 'item:crown', type: 'campaign', category: 'Wondrous Item', unique: true },
    { id: 'item:mop', type: 'campaign', category: 'Adventuring Gear' },
    { id: 'item:cloak', type: 'campaign', category: 'Wondrous Item', unique: true },
    { id: 'equipment:shield', type: 'gear', category: 'Armor' },
    { id: 'equipment:bread', type: 'gear', category: 'Food and Drink' },
    { id: 'equipment:backpack', type: 'gear', category: 'Adventuring Gear' },
  ],
  items: {
    crown: { avatar: '/crown.jpg' },
    mop: { icon: 'gi/GiBroom' },
    cloak: { library: { ref: 'magicItem', key: 'cloak_of_protection' } },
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
  ],
})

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

describe('itemLooks', () => {
  it('reads a picture and a kind from the campaign item or its library entry', () => {
    expect(looks('item:crown')).toEqual({ kind: 'special', picture: '/crown.jpg' })
    expect(looks('item:mop')).toEqual({ kind: 'gear', icon: 'gi/GiBroom' })
    expect(looks('item:cloak')).toEqual({
      kind: 'special',
      picture: '/assets/library/items/cloak.webp',
    })
    expect(looks('equipment:shield')).toEqual({
      kind: 'arms',
      picture: '/assets/library/items/shield.webp',
    })
    expect(looks('equipment:bread')).toEqual({ kind: 'food' })
    expect(looks('equipment:unknown')).toEqual({ kind: 'gear' })
  })
})

describe('bagKind', () => {
  it('files the campaign’s real items by what they are, not by the shop that sells them', async () => {
    const { catalogue } = await buildPlayCatalogue()
    const kind = (id: string) => bagKind(catalogue.find((entry) => entry.id === id))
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
    expect(bagKind({ id: 'magicItem:sword', type: 'magic', category: 'Weapon' })).toBe('special')
    expect(bagKind({ id: 'item:plate', type: 'campaign', category: 'Armor', unique: true })).toBe(
      'special',
    )
    expect(bagKind({ id: 'item:shot', type: 'campaign', category: 'Ammunition' })).toBe(
      'ammunition',
    )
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
