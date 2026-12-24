import { describe, expect, it } from 'vitest'

import { freshSheet, type SheetFields } from '../../convex/model'
import {
  coinGift,
  dmPcView,
  effectChoices,
  effectOfChoice,
  effectPut,
  itemGift,
  partyRows,
  playAsPath,
  tokenPurchase,
} from './dm-party'
import type { PlayPack } from './play-pack'
import { testPaladinSheet } from './player-sheet-test-sheet'

const sheet = testPaladinSheet()
const pack: PlayPack = {
  suggestions: [],
  build: 'test',
  sheet,
  spells: { bless: { name: 'Bless', duration: '1 minute', text: [] } },
  effects: { marked: { name: 'Marked by the Dust', text: 'Something follows you.' } },
}
const rested = (): SheetFields => freshSheet(sheet.maxHp)
const view = (fields: Partial<SheetFields> = {}) =>
  dmPcView('devan', { ...rested(), ...fields }, pack)
const newId = () => 'c-new'

describe('the DM’s view of a PC', () => {
  it('reads a rested PC as full, with nothing spent or on them', () => {
    expect(view()).toMatchObject({
      pc: 'devan',
      name: sheet.name,
      hp: sheet.maxHp,
      hpPercent: 100,
      hpLevel: 'fine',
      effects: [],
      spent: [],
      exhaustion: 0,
      inspiration: false,
      dmTokens: 0,
      curseTokens: 0,
    })
    expect(view().down).toBeUndefined()
  })

  it('lists only what is spent, with what is left', () => {
    const { spent } = view({ spentSlots: { '1': 2 }, spentHitDice: { '10': 1 } })
    expect(spent).toEqual([
      { name: '1st slots', left: sheet.slots[0]! - 2, max: sheet.slots[0] },
      { name: 'Hit dice d10', left: sheet.hitDice[0]!.count - 1, max: sheet.hitDice[0]!.count },
    ])
  })

  it('grades hit points and says who is down', () => {
    expect(view({ hp: Math.floor(sheet.maxHp * 0.4) }).hpLevel).toBe('hurt')
    expect(view({ hp: 1 }).hpLevel).toBe('critical')
    expect(view({ hp: 0, deathSaves: { successes: 1, failures: 2 } })).toMatchObject({
      down: 'dying',
      deathSaves: { successes: 1, failures: 2 },
    })
    expect(view({ hp: 0, down: 'stable' }).down).toBe('stable')
    expect(view({ hp: 0, down: 'dead' }).down).toBe('dead')
  })

  it('keeps the effects the player can’t see, marked hidden', () => {
    const { effects } = view({
      effects: [
        { id: 'a', about: { ref: 'effect', key: 'marked' }, source: 'dm', hiddenFromPlayer: true },
        {
          id: 'b',
          about: { ref: 'rule', key: 'poisoned' },
          source: 'player',
          hiddenFromPlayer: false,
        },
      ],
    })
    expect(effects).toEqual([
      {
        id: 'a',
        name: 'Marked by the Dust',
        detail: 'from you · until you end it',
        hidden: true,
      },
      {
        id: 'b',
        name: 'Poisoned',
        detail: 'from the player · until they remove it',
        hidden: false,
      },
    ])
  })

  it('names the spell they concentrate on, and shows the counts the DM keeps', () => {
    const seen = view({
      concentration: { spell: { ref: 'spell', key: 'bless' }, level: 1, started: 0 },
      exhaustion: 6,
      heroicInspiration: true,
      dmTokens: 3,
      curseTokens: 1,
    })
    expect(seen).toMatchObject({
      concentration: 'Bless',
      exhaustion: 6,
      canTire: false,
      inspiration: true,
      dmTokens: 3,
      curseTokens: 1,
    })
  })
})

describe('the party list', () => {
  const pcs = [
    { key: 'devan', name: 'Devan' },
    { key: 'jim', name: 'Jim', avatar: '/jim.png' },
    { key: 'swift', name: 'Swift' },
  ]
  it('reads each PC through their pack, and says who has no sheet or pack yet', () => {
    const rows = partyRows(
      pcs,
      [
        { pc: 'devan', ...rested() },
        { pc: 'swift', ...rested() },
      ],
      { devan: pack },
    )
    expect(rows.map((row) => [row.pc, row.status])).toEqual([
      ['devan', 'ready'],
      ['jim', 'unopened'],
      ['swift', 'loading'],
    ])
    expect(rows[1]).toEqual({ pc: 'jim', name: 'Jim', avatar: '/jim.png', status: 'unopened' })
  })
})

describe('what the DM puts on a PC', () => {
  it('offers the conditions and the campaign’s effects', () => {
    const spells = { slow: { name: 'Slow', duration: '1 minute', text: [] } }
    const [conditions, protections, campaign] = effectChoices({ ...pack, spells })
    expect(protections!.options).toEqual([{ value: 'spell:slow', name: 'Slow' }])
    expect(conditions!.options).toContainEqual({ value: 'rule:poisoned', name: 'Poisoned' })
    expect(campaign!.options).toEqual([{ value: 'effect:marked', name: 'Marked by the Dust' }])
    expect(effectChoices({ effects: {}, spells: {} })).toHaveLength(1)
  })

  it('turns a choice into an effect from the DM, hidden or shown', () => {
    expect(effectOfChoice('effect:marked', true)).toEqual({
      about: { ref: 'effect', key: 'marked' },
      source: 'dm',
      hiddenFromPlayer: true,
    })
    expect(effectOfChoice('rule:prone', false)?.hiddenFromPlayer).toBe(false)
    expect(effectOfChoice('spell:slow', false)?.about).toEqual({ ref: 'spell', key: 'slow' })
    expect(effectOfChoice('', false)).toBeUndefined()
    expect(effectOfChoice('spell:bless', false)).toBeUndefined()
  })
})

describe('treasure', () => {
  const rope = { id: 'equipment:rope', name: 'Rope' }
  const crown = { id: 'item:crown', name: 'The Crown', unique: true as const }
  const sack = { id: 'equipment:sack', name: 'Sack', container: true as const }
  const held = [
    {
      id: 'on-you/item:crown',
      item: { ref: 'item' as const, key: 'crown' },
      in: 'on-you',
      count: 1,
      attuned: false,
    },
  ]

  it('adds one of an item to its stack on the character', () => {
    expect(itemGift(rope, [], 'Jim', newId)).toEqual({
      change: {
        items: [
          {
            id: 'on-you/equipment:rope',
            item: { ref: 'equipment', key: 'rope' },
            in: 'on-you',
            by: 1,
          },
        ],
      },
      said: 'Gave Rope to Jim.',
    })
  })

  it('gives a container an entry of its own', () => {
    const gift = itemGift(sack, [], 'Jim', newId)
    expect('change' in gift && gift.change.items![0]!.id).toBe('c-new')
  })

  it('refuses a one-of-a-kind item the PC already has', () => {
    expect(itemGift(crown, held, 'Jim', newId)).toEqual({ refused: 'Jim already has The Crown.' })
  })

  it('gives whole coins of one kind', () => {
    expect(coinGift('12', 'gp', 'Jim')).toEqual({
      change: { coins: { gp: 12 } },
      said: 'Gave 12 gold to Jim.',
    })
    expect(coinGift('', 'gp', 'Jim')).toBeUndefined()
    expect(coinGift('0', 'gp', 'Jim')).toBeUndefined()
  })
})

describe('buying an item with DM tokens', () => {
  const blade = { id: 'magicItem:flame_tongue', name: 'Flame Tongue' }
  const jim = { name: 'Jim', dmTokens: 3 }

  it('takes the tokens and gives the item in one change', () => {
    expect(tokenPurchase(blade, '2', jim, [], newId)).toEqual({
      change: {
        step: { dmTokens: -2 },
        items: [
          {
            id: 'on-you/magicItem:flame_tongue',
            item: { ref: 'magicItem', key: 'flame_tongue' },
            in: 'on-you',
            by: 1,
          },
        ],
      },
      said: 'Jim bought Flame Tongue for 2 DM tokens.',
    })
  })

  it('refuses without a price, or with more than the PC has', () => {
    expect(tokenPurchase(blade, '', jim, [], newId)).toEqual({
      refused: 'Set the price in DM tokens first.',
    })
    expect(tokenPurchase(blade, '4', jim, [], newId)).toEqual({
      refused: 'Jim has 3 DM tokens, not 4.',
    })
  })
})

it('opens a PC’s own sheet to play as them', () => {
  expect(playAsPath('swift starblade')).toBe('/play?pc=swift%20starblade')
})

describe('effectPut', () => {
  const held = {
    concentration: { spell: { ref: 'spell' as const, key: 'bless' }, level: 1, started: 0 },
    effects: [
      {
        id: 'mine',
        about: { ref: 'spell' as const, key: 'bless' },
        source: 'player' as const,
        hiddenFromPlayer: false,
      },
    ],
  }
  const condition = (key: string) => ({
    about: { ref: 'rule' as const, key },
    source: 'dm' as const,
    hiddenFromPlayer: false,
  })

  it('ends concentration, and its spell on the caster, with a condition that stops them acting', () => {
    expect(effectPut(condition('stunned'), held, 'e1')).toEqual({
      addEffects: [{ ...condition('stunned'), id: 'e1' }],
      endEffects: ['mine'],
      set: { concentration: null, concentrationCheck: null },
    })
    expect(effectPut(condition('prone'), held, 'e1')).toEqual({
      addEffects: [{ ...condition('prone'), id: 'e1' }],
    })
  })
})
