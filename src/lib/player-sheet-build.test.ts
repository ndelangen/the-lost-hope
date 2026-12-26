import { describe, expect, it } from 'vitest'

import items from '#/data/items/_index'
import pcs from '#/data/pcs/_index'
import type { PC } from '#/definitions/pc'

import { plainSteps } from './ability-steps'
import { loadAllEquipment } from './library-equipment'
import { loadAllMagicItems } from './library-magic-items'
import { spells as librarySpells } from './library-spells'
import { playablePc } from './pc-build'
import { campaignPickablePcs, pickablePcs } from './play-pickable'
import { castOptions, freshState } from './player-sheet'
import { buildSheet, lingerOf, sheetFor } from './player-sheet-build'
import {
  buildCatalogue,
  catalogueById,
  healingDice,
  searchCatalogue,
} from './player-sheet-catalogue'
import { itemRefOf } from './player-sheet-store'
import { testPaladinSheet } from './player-sheet-test-sheet'

describe('Devan’s sheet', () => {
  const sheet = sheetFor('devan')!

  it('reads his numbers from his stat block', () => {
    expect(sheet).toMatchObject({
      name: 'Devan',
      line: 'Half-Orc Paladin 5 · Oath of Glory',
      maxHp: 44,
      ac: 21,
      slots: [4, 2],
      hitDice: [{ count: 5, die: 10 }],
      conModifier: 2,
      speed: 30,
      casters: [{ name: 'Paladin', saveDc: 13, attack: 5 }],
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
    expect(sheet.limited['divine-sense']).toMatchObject({
      name: 'Channel Divinity',
      max: 2,
      shortRest: 'one',
    })
    expect(sheet.usable.map(({ key, spends }) => [key, spends])).toEqual([
      ['divine-sense', 'divine-sense'],
      ['peerless-athlete', 'divine-sense'],
      ['inspiring-smite', 'divine-sense'],
    ])
    expect(sheet.automatic.map((ability) => ability.key)).toEqual(['relentless-endurance'])
    expect(sheet.dropToOne).toBe('relentless-endurance')
    expect(sheet.healingPools).toMatchObject([{ key: 'lay-on-hands', max: 25, curesPoison: true }])
    expect(sheet.traits.map((ability) => ability.name)).toEqual(['Savage Attacks'])
    expect(sheet.features).toMatchObject([
      { name: 'Extra Attack', group: 'damage', cost: 'action' },
    ])
    expect(sheet.attacks[0]).toMatchObject({ group: 'damage', cost: 'action', roll: '1d10 + 5' })
  })

  it('takes his spells from his build and their facts from the library', () => {
    expect(sheet.alwaysPrepared).toEqual([
      'divine_smite',
      'find_steed',
      'guiding_bolt',
      'heroism',
      'enhance_ability',
      'magic_weapon',
    ])
    // He chooses from the paladin list, up to 2nd level: more than he can prepare, so none to start.
    expect(sheet.known).toContain('shield_of_faith')
    expect(sheet.known.every((key) => sheet.sheetSpells[key]!.level <= 2)).toBe(true)
    expect(sheet.startsPrepared).toEqual([])
    // A 5th-level paladin prepares six spells.
    expect(sheet.preparedLimit).toBe(6)
    expect(sheet.sheetSpells.divine_smite).toMatchObject({
      level: 1,
      concentration: false,
      time: 'Bonus Action',
      freeCast: 'free:divine_smite',
      icon: 'gi/GiSunbeams',
      group: 'damage',
      afterHit: true,
    })
    expect(sheet.limited['free:find_steed']).toMatchObject({ max: 1, shortRest: 'none' })
    expect(castOptions(freshState(sheet), sheet, 'find_steed').map(({ kind }) => kind)).toEqual([
      'free',
      'slot',
    ])
  })

  it('shows a spell written out as an ability once, as the spell', () => {
    const shown = [...sheet.usable, ...sheet.features, ...sheet.traits].map(({ key }) => key)
    expect(shown).not.toContain('divine-smite')
    expect(shown).not.toContain('find-steed')
  })

  it('reads his training and his steed from his build', () => {
    expect(sheet.proficiencies).toEqual([
      { label: 'Armour', value: 'Light, medium and heavy armour, shields' },
      { label: 'Weapons', value: 'Simple weapons, martial weapons' },
    ])
    expect(sheet.companion).toEqual({ spell: 'find_steed', name: 'Your companion' })
    expect(sheet.companionSource).toEqual({
      kind: 'library',
      publication: 'player_s_handbook_2024',
      monster: 'otherworldly_steed',
    })
  })

  it('knows rituals and what a test spell list groups', () => {
    const tested = testPaladinSheet()
    const groups = Object.fromEntries(
      Object.values(tested.sheetSpells).map((spell) => [spell.key, spell.group]),
    )
    expect(groups).toMatchObject({
      divine_smite: 'damage',
      searing_smite: 'damage',
      divine_favor: 'damage',
      cure_wounds: 'healing',
      bless: 'utility',
      find_steed: 'utility',
      detect_magic: 'utility',
    })
    expect(tested.sheetSpells.detect_magic).toMatchObject({ ritual: true, concentration: true })
    expect(tested.sheetSpells.bless!.afterHit).toBeUndefined()
  })

  it('carries the lasting effects the campaign put on him, with their triggers', () => {
    const omen = sheet.lasting.find((effect) => effect.name === 'Omen')
    expect(omen?.triggers).toMatchObject([{ on: 'wouldDie' }])
    expect(omen?.text).toContain('drops to 1 instead')
  })

  it('reads from an ability’s own words how long it stays on him, and what waits for after a fight', () => {
    expect(sheet.usable.find((ability) => ability.key === 'divine-sense')?.lingers).toBe(
      '10 minutes',
    )
    expect(sheet.outOfCombat).toEqual(['find_steed', 'divine-sense', 'peerless-athlete'])
    expect(lingerOf('For 1 minute, you have Advantage on attacks.')).toBe('1 minute')
    expect(lingerOf('The target is Frightened for 1 minute.')).toBeUndefined()
  })
})

describe('the picker', () => {
  it('hides retired characters and those without a build', () => {
    const { stats: _stats, ...unbuilt } = pcs.devan
    const picked = pickablePcs({
      b: { ...pcs.devan, name: 'Bea', status: 'active' },
      a: { ...pcs.devan, name: 'Abe', status: 'retired' },
      c: { ...unbuilt, name: 'Ada', status: 'occasional' },
    })
    expect(picked.map((pc) => pc.name)).toEqual(['Bea'])
  })

  it('lists the campaign’s characters at the table who have a sheet', () => {
    const picked = campaignPickablePcs()
    expect(picked.map((pc) => pc.key)).toEqual([
      'auren',
      'cassian_veyl',
      'devan',
      'swift_starblade',
    ])
    for (const pc of picked) expect(sheetFor(pc.key)).toBeDefined()
    // Jim is retired: no sheet, even though his numbers are in the data.
    expect(sheetFor('jim')).toBeUndefined()
  })
})

describe('the other characters’ sheets', () => {
  it('gives Cassian Pact Magic slots that fit his spells, and Wolfie', () => {
    const cassian = sheetFor('cassian_veyl')!
    expect(cassian.pact).toEqual({ level: 3, count: 2 })
    expect(cassian.slots).toEqual([])
    expect(cassian.companion).toEqual({ name: 'Wolfie' })
    const leveled = Object.values(cassian.sheetSpells).find(
      (spell) => spell.level > 0 && !spell.atWill && !spell.freeCast,
    )!
    expect(castOptions(freshState(cassian), cassian, leveled.key)).toContainEqual({
      kind: 'pact',
      level: 3,
      left: 2,
      max: 2,
    })
  })

  it('gives multiclassed Auren one row of slots and a hit die per class', () => {
    const auren = sheetFor('auren')!
    expect(auren.slots).toEqual([4, 3])
    expect(auren.hitDice).toEqual([
      { count: 4, die: 8 },
      { count: 2, die: 6 },
    ])
  })

  it('gives Auren his spells from the library, with the save his targets make', () => {
    const auren = sheetFor('auren')!
    expect(auren.sheetSpells.hideous_laughter).toMatchObject({
      level: 1,
      concentration: true,
      save: 'Wisdom',
    })
    expect(auren.sheetSpells.shocking_grasp).toMatchObject({ spellAttack: true })
    expect(auren.alwaysPrepared).toEqual([
      'shocking_grasp',
      'magic_missile',
      'thunderwave',
      'sanctuary',
      'comprehend_languages',
    ])
    expect(auren.startsPrepared).toContain('hideous_laughter')
    expect(auren.features.map((ability) => ability.key)).not.toContain('hideous-laughter')
  })

  it('explains an ability that makes its targets save, step by step with the DC', () => {
    const cassian = sheetFor('cassian_veyl')!
    const sliver = cassian.features.find((ability) => ability.key === 'mind-sliver')!
    expect(plainSteps(sliver.steps!)).toEqual([
      'Pick one creature within 60 ft.',
      'The target rolls a DC 15 Intelligence saving throw: d20 + its Intelligence save bonus. 15 or higher succeeds.',
      expect.stringMatching(/^Fail: take 7 psychic damage \(or roll 2d6\)/),
      'Success: nothing happens.',
    ])
  })

  it('builds Swift’s sheet', () => {
    expect(sheetFor('swift_starblade')).toMatchObject({ name: 'Swift Starblade' })
  })
})

describe('the sheet’s item catalogue', () => {
  it('says what a magic item does, past the line of facts its book prints first', async () => {
    const catalogue = buildCatalogue({}, new Map(), await loadAllMagicItems())
    const staff = catalogue.find(
      (entry) => entry.id === 'magicItem:staff_of_defense_lost_mine_of_phandelver',
    )!
    expect(staff.about).toMatch(/^Staff, rare · This slender, hollow staff/)
  })

  it('names every item by the ref the live store keeps, and finds items by name', async () => {
    const catalogue = buildCatalogue(items, await loadAllEquipment(), await loadAllMagicItems())
    expect(catalogue.map((entry) => itemRefOf(entry.id).ref)).toEqual(
      catalogue.map((entry) =>
        entry.type === 'campaign' ? 'item' : entry.type === 'gear' ? 'equipment' : 'magicItem',
      ),
    )

    expect(catalogue.find((entry) => entry.id === 'item:steve_mace_of_returning')).toMatchObject({
      type: 'campaign',
      attunement: true,
    })
    expect(catalogue.find((entry) => entry.id === 'magicItem:cloak_of_protection')).toMatchObject({
      type: 'magic',
      attunement: true,
    })
    expect(
      catalogue.find((entry) => entry.id === 'magicItem:potion_of_greater_healing')?.use,
    ).toEqual({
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

  it('indexes a catalogue by item id once, and an unloaded one as empty', async () => {
    const catalogue = buildCatalogue(items, await loadAllEquipment(), new Map())
    const index = catalogueById(catalogue)
    expect(index.get('equipment:javelin')?.name).toBe('Javelin')
    expect(index.size).toBe(catalogue.length)
    expect(catalogueById(catalogue)).toBe(index)
    expect(catalogueById(undefined).size).toBe(0)
  })
})

describe('a character with more than one class', () => {
  const pcOf = (classes: PC['classes']) => ({ ...pcs.auren, classes })
  const build = (pc: PC) =>
    buildSheet({ key: 'test', pc, stats: playablePc(pc)!, spells: librarySpells })

  it('gives each casting ability its own numbers', () => {
    const sheet = build(
      pcOf([
        { class: 'cleric', level: 3 },
        { class: 'wizard', level: 2 },
      ]) as PC,
    )
    // Intelligence 18 and Wisdom 12, at proficiency +3.
    expect(sheet.casters).toEqual([
      { name: 'Cleric', saveDc: 12, attack: 4 },
      { name: 'Wizard', saveDc: 15, attack: 7 },
    ])
    expect(sheet.sheetSpells.bless!.yours).toEqual({ saveDc: 12, attack: 4 })
    expect(sheet.sheetSpells.grease!.yours).toEqual({ saveDc: 15, attack: 7 })
  })

  it('takes its look from the class with the most levels, with the other as an inlay', () => {
    expect(sheetFor('auren')!.look).toEqual({
      craft: 'forged',
      class: 'artificer',
      inlay: 'wizard',
    })
    expect(sheetFor('devan')!.look).toEqual({ craft: 'sworn', class: 'paladin' })
    expect(sheetFor('cassian_veyl')!.look.craft).toBe('occult')
    expect(sheetFor('swift_starblade')!.look).toEqual({
      craft: 'sly',
      class: 'rogue',
      inlay: 'fighter',
    })
  })

  it('shares them where the classes cast alike, and knows Arcane Recovery', () => {
    const sheet = sheetFor('auren')!
    expect(sheet.casters).toEqual([{ name: 'Artificer and Wizard', saveDc: 15, attack: 7 }])
    expect(sheet.slotRecovery).toEqual({ key: 'arcane-recovery', levels: 1 })
    expect(sheet.resistances).toEqual(['Poison'])
  })
})
