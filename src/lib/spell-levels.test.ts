import { describe, expect, it } from 'vitest'

import silas from '#/data/npcs/silas-wren'

import { abilitySteps, plainSteps } from './ability-steps'
import { contentToText } from './campaign'
import { playableStats } from './dm-encounter'
import { spells } from './library-spells'
import { sheetFor } from './player-sheet-build'
import { abilityAtSlotLevel, atSlotLevel, spellLineAt, spellTextAt } from './spell-levels'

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
    expect(at('bless', 1)).toBe('3 creatures')
    expect(at('bane', 2)).toBe('4 creatures')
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
    expect(at('hunger_of_hadar', 4)).toBe('1d6 more cold or acid damage, your choice')
    expect(at('shield', 2)).toBeUndefined()
  })
})

describe('a spell’s text and steps at a slot level', () => {
  it('raises the numbers in what a spell leaves on a target', () => {
    const line = 'At the start of each of its turns, the target takes 1d6 Fire damage.'
    expect(spellLineAt(spells.searing_smite!, 3, line)).toContain('3d6 Fire')
    expect(spellLineAt(spells.searing_smite!, 1, line)).toBe(line)
    expect(spellLineAt(spells.hold_person!, 4, 'Until the spell ends.')).toBe(
      'Until the spell ends.',
    )
  })

  const text = (key: string, level: number) =>
    contentToText(spellTextAt(spells[key]!, level)?.[0] ?? 'as printed').replace(/\s+/g, ' ')

  it('puts the level’s numbers in the text', () => {
    expect(text('thunderwave', 1)).toBe('as printed')
    expect(text('thunderwave', 3)).toContain('takes 4d8 Thunder damage')
    expect(text('magic_missile', 2)).toContain('You create four glowing darts')
    expect(text('armor_of_agathys', 3)).toMatch(/gain 15 temporary .* takes 15 cold/i)
    expect(text('dispel_magic', 5)).toContain('level 5 or lower on the target ends')
    // The extra die against a Fiend stays one die.
    expect(text('divine_smite', 2)).toContain('extra 3d8 Radiant damage')
    expect(text('divine_smite', 2)).toContain('increases by 1d8 if')
    expect(at('find_steed', 3)).toBe('AC 13, 35 hit points')
  })

  it('puts them in the steps the DM reads', () => {
    const stats = silas.stats
    if (!stats || 'ref' in stats) throw new Error('Silas has a stat block of his own')
    const steps = (key: string, level: number) => {
      const ability = stats.abilities.find((candidate) => candidate.key === key)!
      const raised = abilityAtSlotLevel(ability, spells[ability.slotSpell!.key]!, level)
      return plainSteps(abilitySteps(raised, stats, raised.timing), playableStats(stats)).join(' ')
    }
    expect(steps('healing-word', 3)).toContain('regains 6d4 +')
    expect(steps('hold-person', 3)).toContain('two humanoid creatures')
    expect(steps('hold-person', 3)).toContain('Each target rolls')
    expect(steps('spiritual-weapon', 3)).toContain('roll 2d8')
    expect(steps('dispel-magic', 4)).toContain('level 4 or lower')
    expect(steps('spirit-guardians', 3)).toContain('roll 3d8')
  })
})

describe('the party’s spells no open book prints', () => {
  it('are cast from slots like any other spell', () => {
    const cassian = sheetFor('cassian_veyl')!
    expect(cassian.sheetSpells.hunger_of_hadar).toMatchObject({ level: 3, concentration: true })
    expect(cassian.alwaysPrepared).toContain('hunger_of_hadar')
    expect(cassian.sheetSpells.armor_of_agathys!.atLevel[3]?.numbers[0]).toMatchObject({
      value: '15',
      says: 'temporary hit points',
    })
    expect(sheetFor('auren')!.limited['free:sanctuary']).toMatchObject({ max: 1 })
    expect(sheetFor('swift_starblade')!.sheetSpells.catapult_xanathar).toMatchObject({
      level: 1,
      group: 'damage',
    })
  })
})
