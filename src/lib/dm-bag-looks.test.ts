import { describe, expect, it } from 'vitest'

import { bagKind, itemLooks, nowBag, tilesByKind } from './dm-bag-looks'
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

describe('tilesByKind', () => {
  it('files a container and what it holds under their own kinds, saying where each is', () => {
    const pack = { ...row('pack-1', 'equipment:backpack'), container: true }
    const kinds = tilesByKind(
      {
        groups: [
          loose([row('a', 'item:crown'), row('b', 'equipment:shield')]),
          { id: 'pack-1', name: 'backpack', container: pack, rows: [row('c', 'equipment:bread')] },
        ],
      },
      looks,
    )
    expect(kinds.map(({ kind, tiles }) => [kind, tiles.map((tile) => tile.id)])).toEqual([
      ['special', ['a']],
      ['arms', ['b']],
      ['gear', ['pack-1']],
      ['food', ['c']],
    ])
    expect(kinds[3]?.tiles[0]?.inside).toBe('backpack')
  })

  it('still says where a match is when a find left its container out', () => {
    const kinds = tilesByKind(
      { groups: [{ id: 'pack-1', name: 'backpack', rows: [row('c', 'equipment:bread')] }] },
      looks,
    )
    expect(kinds.flatMap((group) => group.tiles)).toMatchObject([{ id: 'c', inside: 'backpack' }])
  })
})

describe('nowBag', () => {
  const facts = (id: string) => ({ name: id })
  const auren = { key: 'auren', name: 'Auren Vale', short: 'Auren' }

  it('says a character without a sheet has no bag', () => {
    expect(nowBag(auren, undefined, facts, looks)).toEqual({
      owner: 'auren',
      name: 'Auren',
      ship: false,
      missing: true,
      coins: [],
      kinds: [],
    })
  })

  it('shows a stored bag by kind, narrowed to a find', () => {
    const held = {
      owner: 'auren',
      short: 'Auren',
      coins: { cp: 0, sp: 0, gp: 7, pp: 0 },
      inventory: [
        {
          id: 'a',
          item: { ref: 'item' as const, key: 'crown' },
          in: 'on-you',
          count: 1,
          attuned: false,
        },
        {
          id: 'b',
          item: { ref: 'equipment' as const, key: 'bread' },
          in: 'on-you',
          count: 2,
          attuned: false,
        },
      ],
    }
    const bag = nowBag(auren, held, facts, looks)
    expect(bag.missing).toBe(false)
    expect(bag.coins.find(({ coin }) => coin === 'gp')?.amount).toBe(7)
    expect(bag.kinds.map(({ kind, tiles }) => [kind, tiles.length])).toEqual([
      ['special', 1],
      ['food', 1],
    ])
    expect(nowBag(auren, held, facts, looks, 'bread').kinds.map(({ kind }) => kind)).toEqual([
      'food',
    ])
  })
})
