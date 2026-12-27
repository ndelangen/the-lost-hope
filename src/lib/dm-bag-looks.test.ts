import { describe, expect, it } from 'vitest'

import { itemLooks, shelves, tilesByKind } from './dm-bag-looks'
import type { BoardGroup, BoardRow } from './dm-bags'

const looks = itemLooks({
  items: {
    crown: { avatar: '/crown.jpg', category: 'Wondrous Item' },
    mop: { icon: 'gi/GiBroom', category: 'Adventuring Gear' },
    cloak: { library: { ref: 'magicItem', key: 'cloak_of_protection' } },
  },
  library: [
    {
      group: 'Blacksmith',
      art: [{ file: '/assets/library/items/shield.webp' }],
      printings: [{ typed: { equipment: { ref: 'equipment', key: 'shield' } } }, {}],
    },
    {
      group: 'Bakery',
      printings: [{ typed: { equipment: { ref: 'equipment', key: 'bread' } } }],
    },
    {
      group: 'Magic items',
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
    expect(looks('item:mop')).toEqual({ kind: 'tools', icon: 'gi/GiBroom' })
    expect(looks('item:cloak')).toEqual({
      kind: 'special',
      picture: '/assets/library/items/cloak.webp',
    })
    expect(looks('equipment:shield')).toEqual({
      kind: 'arms',
      picture: '/assets/library/items/shield.webp',
    })
    expect(looks('equipment:bread')).toEqual({ kind: 'food' })
    expect(looks('equipment:unknown')).toEqual({ kind: 'tools' })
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
      ['tools', ['pack-1']],
      ['food', ['c']],
    ])
    expect(kinds[3]?.tiles[0]?.inside).toBe('backpack')
  })
})

describe('shelves', () => {
  it('lists an item once with everyone who has it', () => {
    const [arms] = shelves(
      [
        { owner: 'auren', groups: [loose([row('a', 'equipment:shield', 2)])] },
        { owner: 'devan', groups: [loose([row('b', 'equipment:shield')])] },
      ],
      looks,
    )
    expect(arms?.items).toHaveLength(1)
    expect(arms?.items[0]?.holders.map(({ owner, count }) => [owner, count])).toEqual([
      ['auren', 2],
      ['devan', 1],
    ])
  })
})
