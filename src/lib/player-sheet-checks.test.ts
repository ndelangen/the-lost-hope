import { describe, expect, it } from 'vitest'

import type { PlayEffect } from './player-sheet'
import { sheetFor } from './player-sheet-build'
import { checkBonus, checkNotes, checksByAbility, passiveScore } from './player-sheet-checks'

const sheet = sheetFor('devan')!
const check = (key: string) => sheet.checks.find((candidate) => candidate.key === key)!
const condition = (key: string, name: string): PlayEffect => ({
  id: 'one',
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

const on = (effects: PlayEffect[], exhaustion = 0) => ({ effects, exhaustion })

describe('what a condition does to a check', () => {
  it('gives disadvantage on every check while Poisoned, and 5 off the passive score', () => {
    const notes = checkNotes(on([condition('poisoned', 'Poisoned')]), check('perception'))
    expect(notes).toMatchObject([{ from: 'Poisoned', short: 'Disadvantage', disadvantage: true }])
    expect(checkBonus(check('perception'), notes)).toBe(check('perception').bonus)
    expect(passiveScore(check('perception'), notes)).toBe(10 + check('perception').bonus - 5)
  })

  it('takes 2 per level of exhaustion off the number you add', () => {
    const notes = checkNotes(on([], 2), check('athletics'))
    expect(notes).toMatchObject([{ from: 'Exhaustion 2', short: '−4', penalty: 4 }])
    expect(checkBonus(check('athletics'), notes)).toBe(check('athletics').bonus - 4)
    expect(passiveScore(check('athletics'), notes)).toBe(10 + check('athletics').bonus - 4)
  })

  it('warns that Frightened depends on what you see, without lowering the passive score', () => {
    const notes = checkNotes(on([condition('frightened', 'Frightened')]), check('insight'))
    expect(notes).toHaveLength(1)
    expect(passiveScore(check('insight'), notes)).toBe(10 + check('insight').bonus)
  })

  it('fails sight and hearing only for Perception', () => {
    const effects = on([condition('blinded', 'Blinded'), condition('deafened', 'Deafened')])
    expect(checkNotes(effects, check('perception')).map((note) => note.short)).toEqual([
      'Fails if it needs sight',
      'Fails if it needs hearing',
    ])
    expect(checkNotes(effects, check('athletics'))).toEqual([])
  })

  it('leaves checks alone for other effects', () => {
    const blessed: PlayEffect = {
      id: 'one',
      name: 'Bless',
      duration: '',
      by: 'dm',
      about: { kind: 'spell', key: 'bless' },
    }
    expect(checkNotes(on([blessed, condition('prone', 'Prone')]), check('stealth'))).toEqual([])
  })
})
