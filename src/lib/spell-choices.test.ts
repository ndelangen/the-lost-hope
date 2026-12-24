import { describe, expect, it } from 'vitest'

import pcs from '#/data/pcs/_index'

import { spells } from './library-spells'
import { preparationsOf } from './pc-build'
import { spellChoices } from './spell-choices'

const choices = (key: 'devan' | 'cassian_veyl' | 'swift_starblade' | 'auren') => {
  const pc = pcs[key]
  return preparationsOf(pc)!.map((entry) => spellChoices(entry, pc.stats!.spells ?? [], spells))
}

describe('what each PC may prepare', () => {
  it('offers a warlock the whole list to 3rd level, without what is always prepared', () => {
    const [warlock] = choices('cassian_veyl')
    // The handbook's list to 3rd level, less Hunger of Hadar, Hideous Laughter, Detect Magic and
    // Comprehend Languages, which are always prepared.
    expect(warlock).toHaveLength(37)
    expect(warlock).toEqual(
      expect.arrayContaining(['arms_of_hadar', 'witch_bolt', 'summon_undead', 'armor_of_agathys']),
    )
    expect(warlock).not.toContain('hunger_of_hadar')
    expect(warlock).not.toContain('eldritch_blast')
  })

  it('offers a paladin the class list, without older printings', () => {
    const [paladin] = choices('devan')
    expect(paladin).toHaveLength(25)
    expect(paladin).toEqual(expect.arrayContaining(['compelled_duel', 'wrathful_smite', 'aid']))
    expect(paladin!.some((key) => key.endsWith('_srd_5_1'))).toBe(false)
  })

  it('offers an Arcane Trickster the wizard’s spells and keeps the one from another book', () => {
    const [rogue] = choices('swift_starblade')
    expect(rogue).toEqual(expect.arrayContaining(['sleep', 'witch_bolt', 'catapult_xanathar']))
    expect(rogue!.every((key) => spells[key]!.level === 1)).toBe(true)
  })

  it('offers an artificer their list and a wizard their spellbook', () => {
    const [artificer, wizard] = choices('auren')
    expect(artificer).toEqual(expect.arrayContaining(['cure_wounds', 'identify']))
    expect(wizard).toEqual([
      'grease',
      'hideous_laughter',
      'shield',
      'protection_from_evil_and_good',
      'feather_fall',
    ])
    expect(artificer).not.toContain('grease')
  })
})
