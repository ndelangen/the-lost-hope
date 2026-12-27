import { describe, expect, it } from 'vitest'

import { addEffect, adjustUses, cast, type PlayState } from './player-sheet'
import {
  availability,
  actionsByCost,
  isOutOfCombat,
  oneSlotNote,
  pinnedFirst,
  sheetActions,
  spellGroup,
  turnCost,
  usableItems,
} from './player-sheet-actions'
import { sheetFor } from './player-sheet-build'
import type { CatalogueEntry } from './player-sheet-catalogue'
import { testPaladinSheet, testPaladinStart } from './player-sheet-test-sheet'

const sheet = testPaladinSheet()
const start = (): PlayState => ({ ...testPaladinStart(sheet), effects: [] })
const catalogue: CatalogueEntry[] = [
  {
    id: 'magicItem:potion_of_greater_healing',
    name: 'Potion of Greater Healing',
    type: 'magic',
    category: 'Potion',
    attunement: false,
    about: '',
    use: { heals: '4d4+4' },
  },
]
const actions = (state = start()) => sheetActions(sheet, state, catalogue)
const named = (name: string, state = start()) =>
  actions(state).find((action) => action.name === name)!

describe('what Devan can do', () => {
  it('reads what something costs from its timing', () => {
    expect(turnCost('Action')).toBe('action')
    expect(turnCost('bonus action')).toBe('bonus')
    expect(turnCost('Bonus Action, which you take immediately after hitting')).toBe('bonus')
    expect(turnCost('Reaction, when you are hit')).toBe('reaction')
    expect(turnCost('10 minutes')).toBe('longer')
  })

  it('reads a spell’s group from what its text does', () => {
    expect(spellGroup('A creature you touch regains a number of Hit Points equal to 2d8.')).toBe(
      'healing',
    )
    expect(spellGroup('The target takes an extra 2d8 Radiant damage.')).toBe('damage')
    expect(spellGroup('You bless up to three creatures.')).toBe('utility')
  })

  it('puts every attack, spell, use, pool and potion in one of the three groups', () => {
    const names = Object.fromEntries(
      (['damage', 'healing', 'utility'] as const).map((group) => [
        group,
        actions()
          .filter((action) => action.group === group)
          .map((action) => action.name),
      ]),
    )
    expect(names.damage).toEqual([
      'Steve, Mace of Returning',
      'Warhammer',
      'Longsword',
      'Javelin',
      'Opportunity Attack',
      'Extra Attack',
      'Divine Smite',
      'Guiding Bolt',
    ])
    expect(names.healing).toEqual([
      'Lay on Hands',
      'Channel Divinity: Inspiring Smite',
      'Cure Wounds',
      'Aid',
      'Lesser Restoration',
      'Potion of Greater Healing',
    ])
    expect(names.utility).toEqual([
      'Channel Divinity: Divine Sense',
      'Channel Divinity: Peerless Athlete',
      'Find Steed',
      'Heroism',
      'Enhance Ability',
      'Magic Weapon',
      'Bless',
      'Detect Magic',
      'Shield of Faith',
    ])
  })

  it('lists everything by what it costs on a turn, damage first within each', () => {
    const lists = actionsByCost(actions())
    expect(lists.map((list) => list.cost)).toEqual([
      'action',
      'bonus',
      'reaction',
      'free',
      'longer',
    ])
    expect(lists.flatMap((list) => list.actions)).toHaveLength(actions().length)
    for (const list of lists) {
      const order = list.actions.map((action) =>
        ['damage', 'healing', 'utility'].indexOf(action.group),
      )
      expect(order).toEqual(order.toSorted((left, right) => left - right))
    }
    expect(lists[1]!.actions.map((action) => action.name)).toContain('Divine Smite')
  })

  it('shows what each costs on a turn', () => {
    expect(named('Divine Smite').cost).toBe('bonus')
    expect(named('Lay on Hands').cost).toBe('bonus')
    expect(named('Bless').cost).toBe('action')
    expect(named('Channel Divinity: Inspiring Smite').cost).toBe('free')
    expect(named('Potion of Greater Healing').cost).toBe('bonus')
  })

  it('lists only the potions that are in the bag', () => {
    expect(
      usableItems([{ id: 'j', item: 'equipment:javelin', in: 'on-you', count: 7 }], catalogue),
    ).toEqual([])
    expect(usableItems(start().bag, undefined)).toEqual([])
  })

  it('knows what belongs outside a fight', () => {
    const outside = actions()
      .filter((action) => isOutOfCombat(action, sheet))
      .map((action) => action.name)
    expect(outside).toEqual([
      'Channel Divinity: Divine Sense',
      'Channel Divinity: Peerless Athlete',
      'Find Steed',
      'Detect Magic',
    ])
  })
})

describe('whether it can be done right now', () => {
  it('can do everything when rested', () => {
    expect(actions().every((action) => availability(action, sheet, start()).can)).toBe(true)
  })

  it('counts the uses that abilities share together', () => {
    const smitten = adjustUses(start(), sheet, 'divine-sense', 1)
    for (const name of ['Divine Sense', 'Peerless Athlete', 'Inspiring Smite'])
      expect(availability(named(`Channel Divinity: ${name}`), sheet, smitten)).toMatchObject({
        can: true,
        left: { count: 1, max: 2 },
      })
    const empty = adjustUses(smitten, sheet, 'divine-sense', 1)
    expect(availability(named('Channel Divinity: Inspiring Smite'), sheet, empty).can).toBe(false)
  })

  it('dims a spell with no slot left, and keeps the free cast for last', () => {
    const empty = { ...start(), spentSlots: { 1: 4, 2: 2 } }
    expect(availability(named('Bless'), sheet, empty)).toMatchObject({
      can: false,
      short: 'No slot left',
    })
    expect(availability(named('Divine Smite'), sheet, empty).can).toBe(true)
    const smitten = cast(empty, sheet, 'divine_smite', 'free', 1).state
    expect(availability(named('Divine Smite'), sheet, smitten)).toMatchObject({
      can: false,
      why: 'Free cast used and no slot left: back after a long rest.',
    })
  })

  it('says a short rest brings back a slot when the spell can use Pact Magic', () => {
    const warlock = { ...sheet, slots: [], pact: { level: 2, count: 2 } }
    const empty = { ...start(), spentPact: 2 }
    expect(availability(named('Bless'), warlock, empty)).toMatchObject({
      can: false,
      why: 'No slot left: back after a short rest.',
    })
  })

  it('counts a ritual as a way to cast only outside a fight', () => {
    const empty = { ...start(), spentSlots: { 1: 4, 2: 2 } }
    const detect = named('Detect Magic')
    expect(availability(detect, sheet, empty, 'fight').can).toBe(false)
    expect(availability(detect, sheet, empty, 'roleplay').can).toBe(true)
  })

  it('dims a used-up ability and an empty pool, and says when they are back', () => {
    const spent = {
      ...start(),
      spentUses: { 'divine-sense': 2 },
      spentPools: { 'lay-on-hands': 25 },
    }
    expect(availability(named('Channel Divinity: Divine Sense'), sheet, spent)).toMatchObject({
      can: false,
      short: 'Used up',
      why: 'Used up: Back after a long rest; 1 comes back on a short rest.',
    })
    expect(availability(named('Lay on Hands'), sheet, spent)).toMatchObject({
      can: false,
      short: 'Empty',
    })
  })

  it('dims everything at 0 HP or while a condition stops you acting', () => {
    const down = { ...start(), hp: 0 }
    expect(actions().some((action) => availability(action, sheet, down).can)).toBe(false)
    const stunned = addEffect(start(), {
      id: 'stunned',
      name: 'Stunned',
      duration: '',
      by: 'dm',
      about: { kind: 'condition', key: 'stunned' },
    })
    expect(availability(named('Warhammer'), sheet, stunned)).toMatchObject({
      can: false,
      short: 'Can’t act',
    })
  })

  it('notes what is on you on an attack, and leaves other actions alone', () => {
    const poisoned = addEffect(start(), {
      id: 'poisoned',
      name: 'Poisoned',
      duration: '',
      by: 'dm',
      about: { kind: 'condition', key: 'poisoned' },
    })
    expect(availability(named('Warhammer'), sheet, poisoned)).toMatchObject({
      can: true,
      notes: [{ short: 'Disadvantage' }],
    })
    expect(availability(named('Lay on Hands'), sheet, poisoned)).toMatchObject({
      can: true,
      notes: [],
    })
  })
})

describe('the one-slot-a-turn reminder', () => {
  const { sheetSpells } = sheetFor('auren')!

  it('comes after a cast on your turn that spent a slot, and only then', () => {
    expect(oneSlotNote(sheetSpells.magic_missile!, 'slot')).toMatch(/^That’s your one spell slot/)
    expect(oneSlotNote(sheetSpells.sanctuary!, 'pact')).toBeDefined()
    expect(oneSlotNote(sheetSpells.sanctuary!, 'free')).toBeUndefined()
    // Shield is a reaction, mostly on someone else's turn.
    expect(oneSlotNote(sheetSpells.shield!, 'slot')).toBeUndefined()
  })
})

describe('opportunity attacks', () => {
  it('is a reaction for everyone, with their best melee weapon', () => {
    const found = ['devan', 'swift_starblade', 'auren', 'cassian_veyl'].map((key) => {
      const action = sheetActions(sheetFor(key)!, { prepared: [], bag: [] }, undefined).find(
        ({ id }) => id === 'attack:opportunity',
      )
      return action?.kind === 'attack' ? [action.cost, action.attack.name] : undefined
    })
    expect(found).toEqual([
      ['reaction', 'Steve, Mace of Returning'],
      ['reaction', 'Rapier'],
      ['reaction', 'Thunder Gauntlets'],
      ['reaction', 'Unarmed Strike'],
    ])
  })
})

describe('pins', () => {
  it('puts pins first and the rest behind them, except the open one', () => {
    const all = actions()
    expect(pinnedFirst(all, [])).toEqual({ shown: all, rest: [] })
    const { shown, rest } = pinnedFirst(all, ['spell:bless'], 'attack:warhammer')
    expect(shown.map(({ id }) => id)).toEqual(['spell:bless', 'attack:warhammer'])
    expect(rest).toHaveLength(all.length - 2)
  })
})
