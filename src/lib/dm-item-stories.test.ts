import { describe, expect, it } from 'vitest'

import { ON_YOU, stackId, type InventoryEntry, type ItemRef } from '../../convex/model'
import { logLines, type LoggedEntry } from './bag-log'
import { goneFromLog, holdersById, itemStories } from './dm-item-stories'

const gear = (key: string): ItemRef => ({ ref: 'equipment', key })
const held = (item: ItemRef, count: number, into = ON_YOU): InventoryEntry => ({
  id: stackId(item, into),
  item,
  in: into,
  count,
  attuned: false,
})
const coins = { cp: 0, sp: 0, gp: 0, pp: 0 }

describe('itemStories', () => {
  const stories = itemStories()

  it('tells of an item nobody has any more, from its first event to its last', () => {
    const broom = stories.find((story) => story.id === 'item:demon_possessed_flying_broom')
    expect(broom?.first.session).toBe(7)
    expect(broom?.last.session).toBeGreaterThanOrEqual(18)
  })

  it('leaves out what the party has not come across', () => {
    expect(stories.map((story) => story.id)).not.toContain('item:the_twin_caskets')
  })
})

describe('holdersById', () => {
  it('adds up one item over a bag and lists every PC who has it', () => {
    const holders = holdersById([
      {
        owner: 'a',
        short: 'A',
        coins,
        inventory: [held(gear('rope'), 1), held(gear('rope'), 2, 'x')],
      },
      { owner: 'b', short: 'B', coins, inventory: [held(gear('rope'), 1)] },
    ])
    expect(holders.get('equipment:rope')).toEqual([
      { owner: 'a', name: 'A', count: 3 },
      { owner: 'b', name: 'B', count: 1 },
    ])
  })
})

describe('goneFromLog', () => {
  it('lists logged items nobody has, once, without the ones the records tell of', () => {
    const entry = (id: string, item: ItemRef, by: number) =>
      ({
        _id: id,
        _creationTime: 0,
        owner: 'a',
        at: Number(id),
        source: 'player',
        items: [{ item, by }],
        coins: {},
      }) as unknown as LoggedEntry
    const lines = logLines([
      entry('1', gear('torch'), 1),
      entry('2', gear('torch'), -1),
      entry('3', gear('rope'), 1),
      entry('4', { ref: 'item', key: 'crown' }, -1),
    ])
    expect(goneFromLog(lines, new Set(['equipment:rope']), new Set(['item:crown']))).toEqual([
      'equipment:torch',
    ])
  })
})
