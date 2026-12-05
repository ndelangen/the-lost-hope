import { describe, expect, it } from 'vitest'

import beasts from '#/data/beasts/_index'
import pcs from '#/data/pcs/_index'
import { PC } from '#/definitions/pc'

import {
  castingAbilityOf,
  companionOwner,
  companionStats,
  type LibraryCompanion,
} from './companion'
import { monsterPrinting } from './library-monsters'
import { ownedCreatureOf } from './owned-creatures'
import { deriveStatBlock } from './stat-block'

const defender = {
  creature: { ref: 'monster', key: 'steel_defender' },
  publication: { ref: 'publication', key: 'tasha_s_cauldron_of_everything' },
  name: 'Bolt',
  class: 'artificer',
} as const

/** A 9th-level artificer with Intelligence 18. */
const artificer = PC.parse({
  name: 'Tinker',
  player: 'Test',
  status: 'active',
  classes: [{ class: 'artificer', level: 9 }],
  companions: [defender],
  stats: {
    size: 'small',
    type: 'humanoid',
    ac: 16,
    maxHp: 60,
    speed: { walk: 25 },
    scores: { str: 8, dex: 14, con: 14, int: 18, wis: 12, cha: 10 },
    abilities: [],
  },
})

describe('a PC’s companion', () => {
  const { printing, owned } = monsterPrinting(defender.creature, defender.publication)!

  it('takes its level, proficiency and Intelligence from its PC', () => {
    const block = deriveStatBlock(companionStats(artificer, defender, printing.stats, owned))
    // 2 + Intelligence modifier (4) + 5 × artificer level (9)
    expect(block.maxHp).toBe(51)
    expect(block.proficiencyBonus).toBe(4)
    expect(block.abilities['force-empowered-rend']?.summary).toBeDefined()
  })

  it('attacks with its PC’s spell attack and adds their proficiency bonus to damage', () => {
    const stats = companionStats(artificer, defender, printing.stats, owned)
    const rend = stats.abilities.find(({ key }) => key === 'force-empowered-rend')!
    // Spell attack: proficiency (4) + Intelligence modifier (4)
    expect(rend.attack?.printedBonus).toBe(8)
    expect(rend.attack?.damage[0]?.printedBonus).toBe(4)
  })
})

describe('the numbers a companion borrows', () => {
  const printing = monsterPrinting(defender.creature, defender.publication)
  const creature = ownedCreatureOf(printing!.owned!.publication, printing!.owned!.monster)!

  it('is found in the library', () => {
    expect(printing).toBeDefined()
  })

  it('keeps the level of its class inside the levels the feature has', () => {
    const low = PC.parse({ ...artificer, classes: [{ class: 'artificer', level: 1 }] })
    expect(companionOwner(low, defender, creature).level).toBe(3)
    const multiclass = PC.parse({
      ...artificer,
      classes: [
        { class: 'artificer', level: 6 },
        { class: 'fighter', level: 6 },
      ],
    })
    // The artificer level, not the character level of 12.
    expect(companionOwner(multiclass, defender, creature).level).toBe(6)
  })

  it('casts with the ability of the class it comes from, and never guesses', () => {
    expect(castingAbilityOf(artificer, defender)).toBe('int')
    const barbarian = PC.parse({
      ...artificer,
      classes: [{ class: 'barbarian', level: 9 }],
      companions: [{ ...defender, class: 'barbarian' }],
    })
    expect(() => castingAbilityOf(barbarian, { ...defender, class: 'barbarian' })).toThrow(
      'casts no spells',
    )
  })

  it('takes a summoned companion’s casting from the spell’s class on the build', () => {
    const devan = pcs.devan
    const steed = devan.companions!.find((companion) => 'spell' in companion)!
    expect('beast' in steed ? undefined : castingAbilityOf(devan, steed)).toBe('cha')
  })

  it('needs the PC’s ability scores rather than guessing them', () => {
    const { stats: _, ...plain } = artificer
    expect(() => companionOwner(PC.parse(plain), defender, creature)).toThrow(
      'needs ability scores',
    )
  })
})

describe('companions in the campaign', () => {
  const companions = Object.values(pcs).flatMap((pc) =>
    (pc.companions ?? []).map((companion) => ({ pc, companion })),
  )

  it('point at a campaign beast with a stat block', () => {
    const kept = companions.flatMap(({ companion }) =>
      'beast' in companion ? [companion.beast.key] : [],
    )
    expect(kept.filter((key) => !beasts[key as keyof typeof beasts]?.stats)).toEqual([])
  })

  it('point at a library creature, a printing of it, and options it has', () => {
    for (const { pc, companion } of companions.filter(
      (entry): entry is { pc: (typeof entry)['pc']; companion: LibraryCompanion } =>
        !('beast' in entry.companion),
    )) {
      const printing = monsterPrinting(companion.creature, companion.publication)
      expect(printing, `${pc.name}: ${companion.creature.key}`).toBeDefined()
      for (const key of companion.options ?? [])
        expect(printing?.printing.stats.options?.map((option) => option.key)).toContain(key)
      // A companion that follows its PC needs the ability the PC casts with.
      const follows = Boolean(printing?.owned)
      expect(() => follows && castingAbilityOf(pc, companion)).not.toThrow()
    }
  })
})
