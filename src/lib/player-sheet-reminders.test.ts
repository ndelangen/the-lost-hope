import { describe, expect, it } from 'vitest'

import { addEffect, cast, freshState, type PlayEffect, type PlayState } from './player-sheet'
import { sheetFor, type Sheet } from './player-sheet-build'
import { remindersFor, standingLines } from './player-sheet-reminders'
import { testPaladinSheet, testPaladinStart } from './player-sheet-test-sheet'

const sheet = testPaladinSheet()
const start = (): PlayState => ({ ...testPaladinStart(sheet), effects: [] })
const laughter: PlayEffect = {
  id: 'laughter',
  name: 'Hideous Laughter',
  duration: '1 minute, concentration of the caster',
  by: 'dm',
  about: { kind: 'spell', key: 'hideous_laughter' },
  conditions: ['prone', 'incapacitated'],
  repeatSave: { moments: ['end-of-turn', 'damaged'], ability: 'wis', dc: 14 },
}
const attackOf = (of: Sheet, key: string) => of.attacks.find((attack) => attack.key === key)
const from = (reminders: readonly { from: string }[]) => reminders.map((reminder) => reminder.from)

describe('reminders at the moments the sheet knows', () => {
  it('offers the smite and the crit trait when you hit', () => {
    const reminders = remindersFor('hit', sheet, start(), { attack: attackOf(sheet, 'warhammer') })
    expect(from(reminders)).toEqual(['Divine Smite', 'Savage Attacks'])
    expect(reminders[0]).toMatchObject({ spell: 'divine_smite' })
    expect(reminders[0]!.text).toBe(
      'Bonus action, right now: The target takes an extra 2d8 Radiant damage from the attack.',
    )
  })

  it('knows what a rogue adds to a weapon, and that a spell attack takes none of it', () => {
    const swift = sheetFor('swift_starblade')!
    const hit = (key: string) =>
      from(remindersFor('hit', swift, freshState(swift), { attack: attackOf(swift, key) }))
    expect(hit('rapier')).toEqual(['Rapier', 'Sneak Attack', 'Cunning Strike'])
    expect(hit('dagger')).toEqual(['Sneak Attack', 'Cunning Strike'])
    expect(hit('fire-bolt')).toEqual([])
  })

  it('adds the spell you are holding when it rides on a hit', () => {
    const state = { ...start(), concentration: { spell: 'divine_favor', level: 1 } }
    expect(
      from(remindersFor('hit', sheet, state, { attack: attackOf(sheet, 'warhammer') })),
    ).toContain('Divine Favor')
  })

  // Hideous Laughter leaves him Incapacitated, which stops his Aura of Protection: +5, not +7.
  it('asks for the repeated save of an effect when you take damage', () => {
    const state = addEffect(start(), laughter)
    expect(remindersFor('damaged', sheet, state)).toMatchObject([
      {
        from: 'Hideous Laughter',
        text: 'You took damage: roll a Wisdom save (d20 +5) against DC 14. A success ends Hideous Laughter.',
      },
    ])
    expect(remindersFor('damaged', sheet, start())).toEqual([])
  })

  it('keeps what an effect asks every turn as a line on the effect', () => {
    const state = addEffect(start(), laughter)
    expect(standingLines(state.effects[0]!, sheet, state)).toEqual([
      'At the end of each of your turns: roll a Wisdom save (d20 +5) against DC 14. A success ends Hideous Laughter.',
    ])
    const tired = { ...state, exhaustion: 1 }
    expect(standingLines(tired.effects[0]!, sheet, tired)[0]).toContain('d20 +3')
  })

  it('fires the campaign’s own triggers when you drop to 0 HP', () => {
    const reminders = remindersFor('wouldDie', sheet, { ...start(), hp: 0 })
    expect(from(reminders)).toEqual(['Relentless Endurance', 'Omen'])
    const used = { ...start(), hp: 0, spentUses: { 'relentless-endurance': 1 } }
    expect(from(remindersFor('wouldDie', sheet, used))).toEqual(['Omen'])
  })

  it('reminds of the steed’s Life Bond when a healing spell is cast beside it', () => {
    const summoned = cast(start(), sheet, 'find_steed', 'free', 2).state
    expect(from(remindersFor('cast', sheet, summoned, { spell: 'cure_wounds' }))).toEqual([
      'Your companion: Life Bond',
    ])
    expect(remindersFor('cast', sheet, summoned, { spell: 'bless' })).toEqual([])
    expect(remindersFor('cast', sheet, start(), { spell: 'cure_wounds' })).toEqual([])
  })

  it('offers to end what a rest has outlasted', () => {
    const state = addEffect(addEffect(start(), laughter), {
      id: 'aid',
      name: 'Aid',
      duration: '8 hours',
      by: 'you',
      about: { kind: 'spell', key: 'aid' },
    })
    expect(from(remindersFor('shortRest', sheet, state))).toEqual(['Hideous Laughter'])
    expect(from(remindersFor('longRest', sheet, state))).toEqual(['Hideous Laughter', 'Aid'])
    expect(remindersFor('shortRest', sheet, state)[0]).toMatchObject({
      effect: state.effects[0]!.id,
    })
  })

  it('says when an ended effect no longer changes your rolls', () => {
    const state = addEffect(start(), laughter)
    expect(remindersFor('ended', sheet, start(), { effect: state.effects[0]! })).toHaveLength(1)
    const plain: PlayEffect = {
      id: 'armor',
      name: 'Mage Armor',
      duration: '8 hours',
      by: 'you',
      about: { kind: 'spell', key: 'mage_armor' },
    }
    expect(remindersFor('ended', sheet, start(), { effect: plain })).toEqual([])
  })
})
