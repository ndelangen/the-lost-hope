import { describe, expect, it } from 'vitest'

import items from '#/data/items/_index'
import pcs from '#/data/pcs/_index'

import { loadAllEquipment } from './library-equipment'
import { loadAllMagicItems } from './library-magic-items'
import { castOptions } from './play-prototype'
import { buildCatalogue, healingDice, searchCatalogue } from './play-prototype-catalogue'
import { PLAY_SAMPLES } from './play-prototype-samples'
import { pickablePcs, playableKeys, sheetFor, startingState } from './play-prototype-sheet'

describe('Devan’s prototype sheet', () => {
  const sheet = sheetFor('devan')!

  it('reads his numbers from his stat block', () => {
    expect(sheet).toMatchObject({
      name: 'Devan',
      line: 'Half-Orc Paladin 5',
      maxHp: 60,
      ac: 21,
      slots: [4, 2],
      hitDice: [{ count: 5, die: 10 }],
      conModifier: 2,
      speed: 30,
      spellSaveDc: 13,
      spellAttack: 5,
      conSave: 2,
    })
    expect(sheet.saves.filter((save) => save.proficient).map((save) => save.id)).toEqual([
      'wis',
      'cha',
    ])
  })

  it('derives attacks, limited features and the healing pool from his abilities', () => {
    expect(sheet.attacks.map(({ name, bonus, damage }) => [name, bonus, damage])).toEqual([
      ['Steve, Mace of Returning', 8, '1d10 + 5 bludgeoning'],
      ['Warhammer', 7, '1d8 + 4 bludgeoning'],
      ['Longsword', 7, '1d8 + 4 slashing'],
      ['Javelin', 7, '1d6 + 4 piercing'],
    ])
    expect(sheet.limited['divine-sense']).toMatchObject({ max: 2, shortRest: 'one' })
    expect(sheet.usable.map((ability) => ability.key)).toEqual(['divine-sense'])
    expect(sheet.automatic.map((ability) => ability.key)).toEqual(['relentless-endurance'])
    expect(sheet.dropToOne).toBe('relentless-endurance')
    expect(sheet.healingPools).toMatchObject([{ key: 'lay-on-hands', max: 25, curesPoison: true }])
    expect(sheet.traits.map((ability) => ability.name)).toEqual(['Savage Attacks'])
    expect(sheet.features).toMatchObject([
      { name: 'Extra Attack', group: 'damage', cost: 'action' },
    ])
    expect(sheet.attacks[0]).toMatchObject({ group: 'damage', cost: 'action', roll: '1d10 + 5' })
  })

  it('takes spell facts from the library', () => {
    expect(sheet.sheetSpells.bless).toMatchObject({
      name: 'Bless',
      level: 1,
      concentration: true,
      time: 'Action',
      higherLevels: 'You can target one additional creature for each spell slot level above 1.',
    })
    expect(sheet.sheetSpells.divine_smite).toMatchObject({
      concentration: false,
      time: 'Bonus Action',
      freeCast: 'free:divine_smite',
      icon: 'gi/GiSunbeams',
    })
    expect(castOptions(startingState(sheet), sheet, 'find_steed').map(({ kind }) => kind)).toEqual([
      'free',
      'slot',
    ])
  })

  it('puts every spell in a group and knows rituals and smites', () => {
    const groups = Object.fromEntries(
      Object.values(sheet.sheetSpells).map((spell) => [spell.key, spell.group]),
    )
    expect(groups).toMatchObject({
      divine_smite: 'damage',
      searing_smite: 'damage',
      divine_favor: 'damage',
      cure_wounds: 'healing',
      aid: 'healing',
      lesser_restoration: 'healing',
      bless: 'utility',
      find_steed: 'utility',
      detect_magic: 'utility',
    })
    expect(sheet.sheetSpells.detect_magic).toMatchObject({ ritual: true, concentration: true })
    expect(sheet.sheetSpells.divine_smite!.afterHit).toBe(true)
    expect(sheet.sheetSpells.bless!.afterHit).toBeUndefined()
  })

  it('carries the lasting effects the campaign put on him, with their triggers', () => {
    const omen = sheet.lasting.find((effect) => effect.name === 'Omen')
    expect(omen?.triggers).toMatchObject([{ on: 'wouldDie' }])
    expect(omen?.text).toContain('drops to 1 instead')
  })

  it('hides retired characters from the picker', () => {
    const picked = pickablePcs({
      b: { ...pcs.devan, name: 'Bea', status: 'active' },
      a: { ...pcs.devan, name: 'Abe', status: 'retired' },
      c: { ...pcs.devan, name: 'Ada', status: 'active' },
    })
    expect(picked.map((pc) => pc.name)).toEqual(['Ada', 'Bea'])
  })

  it('starts rested with the sample prepared spells within the limit', () => {
    const state = startingState(sheet)
    expect(state.hp).toBe(60)
    expect(state.prepared.length).toBeLessThanOrEqual(sheet.preparedLimit)
    expect(state.prepared.every((key) => sheet.known.includes(key))).toBe(true)
  })

  it('is the only sheet the prototype plays', () => {
    expect(playableKeys()).toEqual(['devan'])
    expect(sheetFor('auren')).toBeUndefined()
  })
})

describe('the prototype’s item catalogue', () => {
  it('holds every sample item and finds items by name', async () => {
    const catalogue = buildCatalogue(items, await loadAllEquipment(), await loadAllMagicItems())
    const ids = new Set(catalogue.map((entry) => entry.id))
    const sampleItems = Object.values(PLAY_SAMPLES).flatMap((sample) =>
      sample.bag.map((held) => held.item),
    )
    expect(sampleItems.filter((item) => !ids.has(item))).toEqual([])

    expect(
      catalogue.find((entry) => entry.id === 'campaign:steve_mace_of_returning'),
    ).toMatchObject({ type: 'campaign', attunement: true })
    expect(catalogue.find((entry) => entry.id === 'magic:cloak_of_protection')).toMatchObject({
      type: 'magic',
      attunement: true,
    })
    expect(catalogue.find((entry) => entry.id === 'magic:potion_of_greater_healing')?.use).toEqual({
      heals: '4d4+4',
    })
    expect(catalogue.find((entry) => entry.id === 'equipment:javelin')?.use).toBeUndefined()
    expect(healingDice('Potion of Healing', 'You regain 2d4 + 2 hit points.')).toBe('2d4+2')
    expect(healingDice('Potion of Growth', 'You grow.')).toBeUndefined()
    expect(searchCatalogue(catalogue, '')).toHaveLength(6)
    const hits = searchCatalogue(catalogue, 'jave')
    expect(hits[0]?.name).toBe('Javelin')
    expect(hits.length).toBeLessThanOrEqual(12)
    expect(searchCatalogue(catalogue, 'zzzz')).toEqual([])
  })
})
