import { describe, expect, it } from 'vitest'

import { applyChange, freshSheet, type SheetFields } from '../../convex/model'
import { effectFacts } from './play-pack'
import {
  addCondition,
  addItem,
  cast,
  deathSave,
  keepConcentration,
  longRest,
  spendDmToken,
  takeDamage,
  stackId,
  toggleAttunement,
  ON_YOU,
  type PlayState,
} from './player-sheet'
import { changeOf, countedAt, fieldsOf, itemRefOf, playStateOf } from './player-sheet-store'
import { testPaladinSheet, testPaladinStart } from './player-sheet-test-sheet'

const sheet = testPaladinSheet()
const NOW = 1_700_000_000_000
const explain = effectFacts({
  sheet,
  spells: Object.fromEntries(
    Object.entries(sheet.sheetSpells).map(([key, spell]) => [key, spell.entry]),
  ),
  effects: {},
})

/** What the store holds after the player's actions, and what the sheet then shows. */
function played(stored: SheetFields, ...actions: ((state: PlayState) => PlayState)[]) {
  let fields = stored
  for (const action of actions) {
    const before = playStateOf(fields, sheet.maxHp, explain)
    const change = changeOf(before, action(before))
    if (change) fields = applyChange(fields, change, NOW)
  }
  return { fields, state: playStateOf(fields, sheet.maxHp, explain) }
}

describe('a sheet stored before a level up', () => {
  const older = (hp: number): SheetFields => ({ ...freshSheet(hp), maxHp: undefined })

  it('raises the hit points with the maximum, less the damage taken', () => {
    expect(countedAt('auren', older(51), 61).hp).toBe(61)
    expect(countedAt('cassian_veyl', older(40), 51).hp).toBe(48)
  })

  it('counts damage from the maximum, not from more hit points than that', () => {
    const { fields } = played(countedAt('devan', older(60), 44), (state) => ({
      ...state,
      hp: state.hp - 10,
    }))
    expect(fields.hp).toBe(34)
  })
})

describe('a spell held on yourself', () => {
  it('comes back from the store with the effect it keeps on you', () => {
    const how = { id: 'mine', duration: 'Concentration, up to 10 minutes' }
    const { fields, state } = played(
      freshSheet(44),
      (current) => cast(current, sheet, 'shield_of_faith', 'slot', 1, how).state,
    )
    expect(fields.concentration).toMatchObject({ effect: 'mine' })
    expect(state.concentration).toEqual({ spell: 'shield_of_faith', level: 1, effect: 'mine' })
  })
})

describe('the sheet and the live store', () => {
  it('reads a fresh stored sheet as a rested character', () => {
    expect(playStateOf(freshSheet(60), 60, explain)).toMatchObject({
      hp: 60,
      stable: false,
      dead: false,
      effects: [],
      bag: [],
    })
    expect(playStateOf(freshSheet(60), 60, explain).dying).toBeUndefined()
  })

  it('says the same thing both ways round', () => {
    const state = testPaladinStart(sheet)
    expect(playStateOf(fieldsOf(state), sheet.maxHp, explain)).toEqual(state)
  })

  it('never shows an effect the DM hides from the player, and never ends it', () => {
    const curse = {
      id: 'c1',
      about: { ref: 'effect' as const, key: 'curse' },
      source: 'dm' as const,
      hiddenFromPlayer: true,
    }
    const stored = { ...freshSheet(60), effects: [curse] }
    expect(playStateOf(stored, 60, explain).effects).toEqual([])
    const { fields, state } = played(
      stored,
      (current) => addCondition(current, sheet, 'p1', 'prone', 'Prone').state,
      (current) => longRest(current, sheet).state,
    )
    expect(state.effects.map((effect) => effect.name)).toEqual(['Prone'])
    expect(fields.effects.map((effect) => effect.about.key)).toEqual(['curse', 'prone'])
    expect(fields.effects[1]).toMatchObject({
      source: 'player',
      about: { ref: 'rule', key: 'prone' },
    })
  })

  it('stores a cast as a spent slot and a concentration with the store’s own start', () => {
    const { fields, state } = played(
      fieldsOf(testPaladinStart(sheet)),
      (current) => cast(current, sheet, 'bless', 'slot', 1).state,
      (current) => takeDamage(current, sheet, 12).state,
    )
    expect(fields).toMatchObject({
      hp: 32,
      spentSlots: { '1': 1 },
      concentration: { spell: { ref: 'spell', key: 'bless' }, level: 1, started: NOW },
      concentrationCheck: { damage: 12, dc: 10 },
    })
    expect(state.concentration).toEqual({ spell: 'bless', level: 1 })
  })

  it('stores every save owed, and drops them one by one', () => {
    const hit = (amount: number) => (current: PlayState) => takeDamage(current, sheet, amount).state
    const steps = [
      (current: PlayState) => cast(current, sheet, 'bless', 'slot', 1).state,
      hit(12),
      hit(30),
    ]
    const { fields, state } = played(fieldsOf(testPaladinStart(sheet)), ...steps)
    expect(fields.concentrationCheck).toEqual({
      damage: 12,
      dc: 10,
      later: [{ damage: 30, dc: 15 }],
    })
    expect(state.concentrationChecks).toHaveLength(2)
    const once = played(fieldsOf(testPaladinStart(sheet)), ...steps, keepConcentration)
    expect(once.fields.concentrationCheck).toEqual({ damage: 30, dc: 15 })
    const twice = played(
      fieldsOf(testPaladinStart(sheet)),
      ...steps,
      keepConcentration,
      keepConcentration,
    )
    expect(twice.fields.concentrationCheck).toBeUndefined()
  })

  it('keeps death saves, and what came of them, across devices', () => {
    const { fields, state } = played(
      freshSheet(sheet.maxHp),
      (current) => takeDamage(current, sheet, sheet.maxHp).state,
      (current) => deathSave(current, 'success').state,
    )
    expect(fields).toMatchObject({ hp: 0, deathSaves: { successes: 1, failures: 0 } })
    expect(state.dying).toEqual({ successes: 1, failures: 0 })
    const stable = played(
      fields,
      (current) => deathSave(current, 'success').state,
      (current) => deathSave(current, 'success').state,
    )
    expect(stable.fields.down).toBe('stable')
    expect(stable.state).toMatchObject({ stable: true, dead: false })
    expect(stable.state.dying).toBeUndefined()
  })

  it('adds an item by its ref, newest on top, and attunes to it', () => {
    const cloak = stackId('magicItem:cloak_of_protection', ON_YOU)
    const { fields, state } = played(
      fieldsOf(testPaladinStart(sheet)),
      (current) =>
        addItem(
          current,
          'magicItem:cloak_of_protection',
          'Cloak of Protection',
          { id: ON_YOU, name: 'you' },
          { newId: 'x' },
          () => '',
        ).state,
      (current) => toggleAttunement(current, cloak, 'Cloak of Protection').state,
    )
    expect(fields.inventory.at(-1)).toEqual({
      id: cloak,
      item: { ref: 'magicItem', key: 'cloak_of_protection' },
      in: ON_YOU,
      count: 1,
      attuned: true,
    })
    expect(state.bag[0]).toEqual({
      id: cloak,
      item: 'magicItem:cloak_of_protection',
      in: ON_YOU,
      count: 1,
      attuned: true,
    })
    expect(itemRefOf('item:a:b')).toEqual({ ref: 'item', key: 'a:b' })
    expect(() => itemRefOf('campaign:x')).toThrow(/Not an item id/)
  })

  it('takes a change back by applying it the other way round', () => {
    const start = fieldsOf(testPaladinStart(sheet))
    const before = playStateOf(start, sheet.maxHp, explain)
    const after = longRest(takeDamage(before, sheet, 20).state, sheet).state
    const hurt = takeDamage(before, sheet, 20).state
    const stored = applyChange(start, changeOf(before, hurt)!, NOW)
    const undone = applyChange(stored, changeOf(hurt, before)!, NOW)
    expect(playStateOf(undone, sheet.maxHp, explain)).toEqual(before)
    expect(after.hp).toBe(sheet.maxHp)
  })

  it('reads a sheet without token counts as none, and stores a spent DM token as a step', () => {
    const stored = { ...freshSheet(40), dmTokens: 2 }
    const before = playStateOf(stored, 40, explain)
    expect(before).toMatchObject({ dmTokens: 2, curseTokens: 0 })
    const change = changeOf(before, spendDmToken(before).state)
    expect(change).toEqual({ step: { dmTokens: -1 } })
    expect(applyChange(stored, change!, NOW).dmTokens).toBe(1)
  })

  it('never shows more hit points than the build allows', () => {
    expect(playStateOf(freshSheet(99), 60, explain).hp).toBe(60)
  })
})
