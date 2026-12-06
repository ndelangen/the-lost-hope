import { describe, expect, it } from 'vitest'

import mortuary from '#/data/library/monsters/adventure-atlas-the-mortuary'
import warcraft from '#/data/library/monsters/d-d-world-of-warcraft'
import dragon from '#/data/npcs/dragon-of-the-mountain'
import type { StatBlock } from '#/definitions/stat-block'

import {
  abilitySources,
  abilitySteps,
  plainSteps,
  sentences,
  splitAtSaveOutcome,
} from './ability-steps'
import { resolveStatBlock } from './dm-campaign'
import { deriveStatBlock } from './stat-block'

const stats = resolveStatBlock(dragon.stats) as StatBlock
const sources = abilitySources(stats)
const ability = (key: string) =>
  [...stats.abilities, ...(stats.legendary?.actions ?? [])].find((entry) => entry.key === key)!
const steps = (key: string) => abilitySteps(ability(key), stats, sources.get(key)!)

describe('ability steps', () => {
  it('walks through an attack with the derived numbers', () => {
    expect(plainSteps(steps('rend'))).toEqual([
      'Uses its action on its turn.',
      'Pick one target within 10 ft. (its reach).',
      'Make an attack roll: roll d20 + 14. If the total equals or beats the target’s AC, it hits.',
      'On a hit, deal 17 slashing damage (or roll 2d8 + 8) plus 4 fire damage (or roll 1d8).',
      'If the d20 shows a 20, it’s a critical hit: roll all the damage dice twice.',
    ])
  })

  it('expands the attacks a Multiattack makes', () => {
    const [, text] = steps('multiattack')
    expect(text?.expand).toEqual(['rend'])
    expect(text?.parts[0]).toMatchObject({ kind: 'term', rule: { key: 'multiattack' } })
  })

  it('walks through a breath weapon from its structured save', () => {
    expect(plainSteps(steps('fire-breath'))).toEqual([
      'Uses its action on its turn.',
      'Choose a 60-ft. cone starting from it.',
      'Every creature in it rolls a DC 21 Dexterity saving throw: d20 + its Dexterity save bonus. 21 or higher succeeds.',
      'Fail: take 60 fire damage (or roll 11d10).',
      'Success: take half (30).',
      'After using it, it’s spent. At the start of its turn, roll a d6: on 5–6 it’s ready again (recharge).',
    ])
    const terms = steps('fire-breath').flatMap((step) =>
      step.parts.flatMap((part) => (part.kind === 'term' ? [part.rule.key] : [])),
    )
    expect(terms).toEqual(
      expect.arrayContaining(['cone', 'saving_throw', 'difficulty_class', 'half_damage']),
    )
  })

  it('names conditions a failed save gives and only the creatures picked', () => {
    expect(plainSteps(steps('frightful-presence'), deriveStatBlock(stats)).slice(1, 4)).toEqual([
      'Everything within 120 ft. of it is caught (an emanation). It picks which creatures in it are affected; the rest are safe.',
      'Every creature in it rolls a DC 21 Wisdom saving throw: d20 + its Wisdom save bonus. 21 or higher succeeds.',
      // The effect reads as the tracker's chip: its condition and how long it lasts.
      'Fail: Frightened for 1 minute',
    ])
  })

  it('says when a legendary action can be used and from what pool', () => {
    expect(plainSteps(steps('tail-sweep'))[0]).toBe(
      'At the end of another creature’s turn, spend 1 of its 3 legendary actions. They refill at the start of its own turn.',
    )
  })

  it('counts limited uses until a rest', () => {
    expect(plainSteps(steps('legendary-resistance'))).toEqual([
      'Always on. It doesn’t take an action.',
      'If it fails a saving throw, it can choose to succeed instead.',
      'It can do this 3 times per day, then it’s spent until a long rest.',
    ])
  })

  it('carries damage types as rule refs so they get their icon and colour', () => {
    const hit = steps('rend')[3]!
    expect(
      hit.parts.filter((part) => part.kind === 'damage').map((part) => part.type?.key),
    ).toEqual(['slashing', 'fire'])
  })

  it('links rules words to the glossary', () => {
    const roll = steps('rend')[2]!
    expect(roll.parts.filter((part) => part.kind === 'term').map((part) => part.rule.key)).toEqual([
      'attack_roll',
      'armor_class',
    ])
  })
})

describe('sentences', () => {
  it('cuts rules text into one step per sentence, keeping references in place', () => {
    const rule = { ref: 'rule', key: 'deafened' } as const
    expect(
      sentences([
        'Chooses a point up to 120 ft. away. For 10 minutes no sound is made within 20 ft. of it. A creature inside is ',
        rule,
        '. ',
        { ability: 'mislead' },
        ' still works.',
      ]),
    ).toEqual([
      ['Chooses a point up to 120 ft. away.'],
      ['For 10 minutes no sound is made within 20 ft. of it.'],
      ['A creature inside is ', rule, '. '],
      [{ ability: 'mislead' }, ' still works.'],
    ])
  })

  it('does not cut at an abbreviation', () => {
    expect(sentences(['Mr. Peace stands within 5 ft. ', { dc: 'cha' }])).toEqual([
      ['Mr. Peace stands within 5 ft. ', { dc: 'cha' }],
    ])
  })
})

describe('text around a save', () => {
  const libraryStep = (block: StatBlock, key: string) => {
    const blockSources = abilitySources(block)
    const found = [...block.abilities, ...(block.legendary?.actions ?? [])].find(
      (entry) => entry.key === key,
    )!
    return plainSteps(abilitySteps(found, block, blockSources.get(key)!))
  }

  it('reads what happens on a successful save after the save steps', () => {
    const exorcist = mortuary.monsters.heralds_of_dust_exorcist!.stats as StatBlock
    const lines = libraryStep(exorcist, 'admit-entity')
    expect(lines[1]).toBe(
      'The exorcist thins the veil of death for a creature it can see within 60 feet of itself, exposing the target to malevolent entities.',
    )
    expect(lines[2]).toMatch(/^Pick one creature/u)
    expect(lines[3]).toMatch(/^The target rolls/u)
    expect(lines[lines.findIndex((line) => line.startsWith('Success:')) + 1]).toBe(
      'On a successful save, the target takes half as much damage only.',
    )
  })

  it('reads a Failure or Success line after the save steps', () => {
    const bronze = warcraft.monsters.bronze_dragonflight_dragon!.stats as StatBlock
    const lines = libraryStep(bronze, 'sands-of-time')
    expect(lines[1]).toBe('The dragon creates a whirlwind of magic sand.')
    expect(lines[2]).toMatch(/^Choose a point/u)
    expect(lines.at(-1)).toBe(
      "Failure or Success: The dragon can't take this action again until the start of its next turn.",
    )
  })

  it('keeps lead-in text first and moves everything from the first outcome on', () => {
    const split = splitAtSaveOutcome(
      sentences([
        'The hag targets one creature. Only a creature that can hear it is affected. Failure: The target is cursed. The curse lasts a day.',
      ]),
    )
    expect(split).toEqual({
      leadIn: [
        ['The hag targets one creature.'],
        ['Only a creature that can hear it is affected.'],
      ],
      after: [['Failure: The target is cursed.'], ['The curse lasts a day.']],
    })
  })

  it('treats repeating the save as following it', () => {
    expect(
      splitAtSaveOutcome(
        sentences([
          'Iggwilv targets one or two creatures. A target can repeat the save at the end of each of its turns.',
        ]),
      ).after,
    ).toEqual([['A target can repeat the save at the end of each of its turns.']])
  })

  it('leaves the outcome of a different save beside that save', () => {
    const text = sentences([
      'Metal objects in the cone stay red-hot. A creature touching one makes a ',
      { dc: 'con' },
      ' Constitution save. On a failure, it takes ',
      { roll: '2d8' },
      ' fire damage.',
    ])
    expect(splitAtSaveOutcome(text)).toEqual({ leadIn: text, after: [] })
  })

  it('keeps all text first when none of it follows the save', () => {
    const text = sentences(['The dragon exhales fire in a 60-foot cone.'])
    expect(splitAtSaveOutcome(text)).toEqual({ leadIn: text, after: [] })
  })
})

describe('who acts', () => {
  it('marks what the DM does and what the targets roll', () => {
    expect(steps('fire-breath').map((step) => step.who)).toEqual([
      'dm',
      'dm',
      'target',
      undefined,
      undefined,
      undefined,
    ])
    expect(steps('rend').map((step) => step.who)).toEqual(['dm', 'dm', 'dm', undefined, undefined])
    expect(steps('legendary-resistance')[0]?.who).toBeUndefined()
  })
})

describe('versatile weapons', () => {
  it('offers the two-handed damage on a hit', () => {
    const versatile = {
      ...stats,
      abilities: [
        {
          key: 'spear',
          name: 'Spear',
          timing: 'action',
          icon: 'gi/GiThrownDaggers',
          intent: 'damage',
          text: [],
          attack: {
            kind: 'melee',
            ability: 'str',
            reach: 5,
            damage: [{ dice: '1d6', type: { ref: 'rule', key: 'piercing' }, addModifier: true }],
            twoHanded: [{ dice: '1d8', type: { ref: 'rule', key: 'piercing' }, addModifier: true }],
          },
        },
      ],
    } as unknown as StatBlock
    const lines = plainSteps(abilitySteps(versatile.abilities[0]!, versatile, 'action'))
    expect(lines.join(' ')).toMatch(/or wielded with two hands \d+/u)
  })
})
