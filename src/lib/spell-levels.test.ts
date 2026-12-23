import { describe, expect, it } from 'vitest'

import { spells } from './library-spells'
import { sheetFor } from './player-sheet-build'
import { atSlotLevel } from './spell-levels'

const at = (key: string, level: number, modifier?: number) =>
  atSlotLevel(spells[key]!, level, modifier)

describe('what a spell does at a slot level', () => {
  it('adds the dice a bigger slot gives', () => {
    expect(at('thunderwave', 1)).toBe('2d8 thunder damage')
    expect(at('thunderwave', 3)).toBe('4d8 thunder damage')
    expect(at('cure_wounds', 2, 3)).toBe('4d8 + 3 hit points back')
    expect(at('cure_wounds', 1, -1)).toBe('2d8 − 1 hit points back')
  })

  it('counts darts and creatures', () => {
    expect(at('magic_missile', 1)).toBe('3 darts, 1d4 + 1 force damage each')
    expect(at('magic_missile', 2)).toBe('4 darts, 1d4 + 1 force damage each')
    expect(at('hideous_laughter', 1)).toBe('1 creature')
    expect(at('invisibility', 3)).toBe('2 creatures')
    expect(at('command', 2)).toBe('2 creatures')
    expect(at('hold_person', 2)).toBe('1 humanoid')
    expect(at('dispel_magic', 4)).toBe('Ends spells up to level 4')
    expect(at('spiritual_weapon', 3, 4)).toBe('2d8 + 4 damage')
  })

  it('reads flat steps and longer durations', () => {
    expect(at('armor_of_agathys', 3)).toBe('15 temporary hit points, 15 damage back')
    expect(at('hex', 1)).toBeUndefined()
    expect(at('hex', 4)).toBe('Lasts up to 8 hours')
    expect(at('hex', 6)).toBe('Lasts 24 hours')
  })

  it('falls back to the spell’s own sentence, and says nothing when a bigger slot adds nothing', () => {
    expect(at('hunger_of_hadar', 3)).toBeUndefined()
    expect(at('hunger_of_hadar', 4)).toMatch(/^The cold or the acid damage, your choice/)
    expect(at('shield', 2)).toBeUndefined()
  })
})

describe('the party’s spells no open book prints', () => {
  it('are cast from slots like any other spell', () => {
    const cassian = sheetFor('cassian_veyl')!
    expect(cassian.sheetSpells.hunger_of_hadar).toMatchObject({ level: 3, concentration: true })
    expect(cassian.alwaysPrepared).toContain('hunger_of_hadar')
    expect(cassian.sheetSpells.armor_of_agathys!.atLevel?.[3]).toMatch(/^15 temporary/)
    expect(sheetFor('auren')!.limited['free:armor_of_agathys']).toMatchObject({ max: 1 })
    expect(sheetFor('swift_starblade')!.sheetSpells.catapult_xanathar).toMatchObject({
      level: 1,
      group: 'damage',
    })
  })
})
