import { describe, expect, it } from 'vitest'

import pcs from '#/data/pcs/_index'
import { PC } from '#/definitions/pc'

import { ABILITY_ICONS } from './ability-icons'
import { loadAllEquipment } from './library-equipment'
import { spells } from './library-spells'
import {
  classLine,
  hitDiceOf,
  pactSlotsOf,
  pcLevel,
  preparationsOf,
  proficiencyLines,
  spellSlotsOf,
} from './pc-build'

const pcWith = (classes: PC['classes'], level?: number) =>
  PC.parse({ name: 'Test', player: 'Test', status: 'active', classes, level })

describe('what class levels give a PC', () => {
  it('adds the class levels up, or keeps the level while a multiclass split is unknown', () => {
    expect(pcLevel(pcs.auren)).toBe(6)
    expect(pcLevel(pcs.jim)).toBe(5)
    expect(pcLevel(pcs.revin_grumblefist)).toBeUndefined()
    expect(classLine(pcs.auren)).toBe('Artificer 4 / Wizard 2')
    expect(classLine(pcs.jim)).toBe('Bard / Sorcerer 5')
    expect(classLine(pcs.devan)).toBe('Paladin 5')
  })

  it('gives Hit Point Dice per die size, and none while a class level is unknown', () => {
    expect(hitDiceOf(pcs.devan)).toEqual(['5d10'])
    expect(hitDiceOf(pcs.auren)).toEqual(['4d8', '2d6'])
    expect(hitDiceOf(pcs.jim)).toBeUndefined()
    expect(
      hitDiceOf(
        pcWith([
          { class: 'paladin', level: 2 },
          { class: 'fighter', level: 3 },
        ]),
      ),
    ).toEqual(['5d10'])
  })

  it('reads one spellcasting class from its own table', () => {
    expect(spellSlotsOf(pcs.devan)).toEqual([4, 2])
    expect(spellSlotsOf(pcs.swift_starblade)).toEqual([3])
    expect(spellSlotsOf(pcWith([{ class: 'paladin', level: 1 }]))).toEqual([2])
    expect(spellSlotsOf(pcWith([{ class: 'rogue', level: 5 }]))).toBeUndefined()
  })

  it('adds a multiclass caster’s levels: halves round up, thirds round down', () => {
    expect(spellSlotsOf(pcs.auren)).toEqual([4, 3])
    expect(
      spellSlotsOf(
        pcWith([
          { class: 'rogue', subclass: 'Arcane Trickster', level: 5 },
          { class: 'paladin', level: 3 },
        ]),
      ),
    ).toEqual([4, 2])
    // Full casters only: every level counts, whatever the split.
    expect(spellSlotsOf(pcs.jim)).toEqual([4, 3, 2])
  })

  it('gives warlock levels Pact Magic instead', () => {
    expect(pactSlotsOf(pcs.cassian_veyl)).toEqual({ level: 3, count: 2 })
    expect(spellSlotsOf(pcs.cassian_veyl)).toBeUndefined()
    expect(pactSlotsOf(pcWith([{ class: 'warlock', level: 11 }]))).toEqual({ level: 5, count: 3 })
  })

  it('counts the spells each class prepares', () => {
    const oneAt = (when: string) => ({ when, count: 'one' })
    expect(preparationsOf(pcs.devan)).toEqual([
      { class: 'paladin', limit: 6, maxLevel: 2, change: oneAt('long rest') },
    ])
    expect(preparationsOf(pcs.cassian_veyl)).toEqual([
      { class: 'warlock', limit: 7, maxLevel: 3, change: oneAt('level') },
    ])
    expect(preparationsOf(pcs.swift_starblade)).toEqual([
      { class: 'rogue', limit: 4, maxLevel: 1, change: oneAt('level') },
    ])
    // Each class of a multiclass prepares by its own level.
    expect(preparationsOf(pcs.auren)).toMatchObject([
      { class: 'artificer', limit: 5, maxLevel: 1 },
      { class: 'wizard', limit: 5, maxLevel: 1 },
    ])
    expect(preparationsOf(pcs.jim)).toBeUndefined()
  })

  it('keeps class levels with one owner', () => {
    expect(() =>
      pcWith(
        [
          { class: 'paladin', level: 2 },
          { class: 'warlock', level: 3 },
        ],
        5,
      ),
    ).toThrow('every class has its own')
    expect(() => pcWith([{ class: 'paladin' }], 5)).toThrow('single class')
    expect(() => pcWith([{ class: 'bard', level: 4 }, { class: 'wizard' }], 4)).toThrow(
      'add up to more',
    )
  })

  it('writes training out as a sheet shows it', () => {
    expect(proficiencyLines(pcs.swift_starblade.stats?.proficiencies)).toEqual([
      { label: 'Armour', value: 'Light and medium armour, shields' },
      {
        label: 'Weapons',
        value: 'Simple weapons, martial weapons, Hand Crossbow, Rapier, Scimitar, Shortsword, Whip',
      },
      { label: 'Tools', value: 'Thieves’ Tools, Navigator’s Tools' },
      { label: 'Vehicles', value: 'Water vehicles' },
    ])
  })
})

describe('PC builds in the campaign', () => {
  it('draw every ability with its own icon instead of the fallback', () => {
    const missing = Object.values(pcs).flatMap((pc) =>
      (pc.stats?.abilities ?? [])
        .filter(({ icon }) => !Object.hasOwn(ABILITY_ICONS, icon))
        .map(({ key, icon }) => `${pc.name}: ${key} ${icon}`),
    )
    expect(missing).toEqual([])
  })

  it('know only spells the library has', () => {
    for (const pc of Object.values(pcs))
      for (const { spell } of pc.stats?.spells ?? [])
        expect(Object.hasOwn(spells, spell.key), `${pc.name}: ${spell.key}`).toBe(true)
  })

  it('are trained with weapons and tools the library has', async () => {
    const equipment = await loadAllEquipment()
    const training = Object.values(pcs).map((pc) => pc.stats?.proficiencies ?? {})
    const weapons = training.flatMap(({ weapons }) =>
      (weapons ?? []).flatMap((weapon) => (typeof weapon === 'string' ? [] : [weapon.key])),
    )
    const tools = training.flatMap(({ tools }) => (tools ?? []).map((tool) => tool.key))
    expect(weapons.filter((key) => equipment.get(key)?.category !== 'Weapon')).toEqual([])
    expect(tools.filter((key) => equipment.get(key)?.category !== 'Tool')).toEqual([])
  })
})
