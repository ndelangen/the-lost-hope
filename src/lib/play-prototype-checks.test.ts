import { describe, expect, it } from 'vitest'

import type { PlayEffect } from './play-prototype'
import {
  checkBonus,
  checkNotes,
  checksByAbility,
  passiveScore,
  searchChecks,
} from './play-prototype-checks'
import { sheetFor } from './play-prototype-sheet'

const sheet = sheetFor('devan')!
const check = (key: string) => sheet.checks.find((candidate) => candidate.key === key)!
const condition = (key: string, name: string): PlayEffect => ({
  id: 1,
  name,
  duration: '',
  by: 'dm',
  about: { kind: 'condition', key },
})

describe('Devan’s skill checks', () => {
  it('lists all 18 skills, trained ones with his proficiency bonus', () => {
    expect(sheet.checks).toHaveLength(18)
    expect(check('perception')).toMatchObject({
      name: 'Perception',
      ability: 'wis',
      abilityName: 'Wisdom',
      training: 'proficient',
    })
    expect(check('perception').bonus).toBe(sheet.block.modifier.wis + sheet.block.proficiencyBonus)
    expect(check('stealth')).toMatchObject({
      training: 'none',
      bonus: sheet.block.modifier.dex,
    })
  })

  it('leads with the most-rolled skills, then the rest by name', () => {
    const names = searchChecks(sheet.checks, '').map((entry) => entry.name)
    expect(names.slice(0, 7)).toEqual([
      'Perception',
      'Athletics',
      'Stealth',
      'Insight',
      'Investigation',
      'Persuasion',
      'Acrobatics',
    ])
    expect(names).toHaveLength(18)
  })

  it('finds skills by name, then by ability', () => {
    expect(searchChecks(sheet.checks, 'per').map((entry) => entry.name)).toEqual([
      'Perception',
      'Performance',
      'Persuasion',
    ])
    expect(searchChecks(sheet.checks, 'hand').map((entry) => entry.name)).toEqual([
      'Animal Handling',
      'Sleight of Hand',
    ])
    expect(searchChecks(sheet.checks, 'str').map((entry) => entry.name)).toEqual(['Athletics'])
    expect(searchChecks(sheet.checks, 'zzz')).toEqual([])
  })

  it('groups skills under every ability, Constitution included', () => {
    const groups = checksByAbility(sheet.checks, sheet.scores)
    expect(groups.map((group) => [group.name, group.checks.length])).toEqual([
      ['Strength', 1],
      ['Dexterity', 3],
      ['Constitution', 0],
      ['Intelligence', 5],
      ['Wisdom', 5],
      ['Charisma', 4],
    ])
  })
})

describe('what a condition does to a check', () => {
  it('gives disadvantage on every check while Poisoned, and 5 off the passive score', () => {
    const notes = checkNotes([condition('poisoned', 'Poisoned')], check('perception'))
    expect(notes).toMatchObject([{ from: 'Poisoned', short: 'Disadvantage', disadvantage: true }])
    expect(checkBonus(check('perception'), notes)).toBe(check('perception').bonus)
    expect(passiveScore(check('perception'), notes)).toBe(10 + check('perception').bonus - 5)
  })

  it('takes 2 per level of Exhaustion off the number you add', () => {
    const tired: PlayEffect = { id: 1, name: 'Exhaustion 2', duration: '', by: 'dm' }
    const notes = checkNotes([tired], check('athletics'))
    expect(notes).toMatchObject([{ short: '−4', penalty: 4 }])
    expect(checkBonus(check('athletics'), notes)).toBe(check('athletics').bonus - 4)
    expect(passiveScore(check('athletics'), notes)).toBe(10 + check('athletics').bonus - 4)
  })

  it('warns that Frightened depends on what you see, without lowering the passive score', () => {
    const notes = checkNotes([condition('frightened', 'Frightened')], check('insight'))
    expect(notes).toHaveLength(1)
    expect(passiveScore(check('insight'), notes)).toBe(10 + check('insight').bonus)
  })

  it('fails sight and hearing only for Perception', () => {
    const effects = [condition('blinded', 'Blinded'), condition('deafened', 'Deafened')]
    expect(checkNotes(effects, check('perception')).map((note) => note.short)).toEqual([
      'Fails if it needs sight',
      'Fails if it needs hearing',
    ])
    expect(checkNotes(effects, check('athletics'))).toEqual([])
  })

  it('leaves checks alone for other effects', () => {
    const blessed: PlayEffect = { id: 1, name: 'Bless', duration: '', by: 'dm' }
    expect(checkNotes([blessed, condition('prone', 'Prone')], check('stealth'))).toEqual([])
  })
})
