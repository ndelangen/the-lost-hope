import { describe, expect, it } from 'vitest'

import cassian from '#/data/pcs/cassian-veyl'
import swift from '#/data/pcs/swift-starblade'

import { libraryCatalog } from './catalog'
import { abilityBrief, draftImport } from './draft'
import cassianSheet from './fixtures/cassian-veyl.json'
import swiftSheet from './fixtures/swift-starblade.json'
import {
  characterServiceUrl,
  type DdbSheet,
  parseSheetResponse,
  readSheet,
  SheetUnavailable,
} from './sheet'

const catalog = libraryCatalog()

/** A fixture to change, as a level-up on D&D Beyond would. */
const sheetOf = (fixture: unknown) => parseSheetResponse(structuredClone(fixture))
const record = (pc: unknown) => structuredClone(pc) as Parameters<typeof draftImport>[0]

/** Cassian as he was at level 5, when the fixture was read. */
const cassianAt5 = {
  ...cassian,
  classes: [{ ...cassian.classes![0]!, level: 5 }],
  stats: {
    ...cassian.stats!,
    maxHp: 43,
    spells: cassian.stats!.spells!.filter(({ spell }) => spell.key !== 'mirror_image'),
    abilities: cassian.stats!.abilities.filter(({ key }) => key !== 'clairvoyant-combatant'),
  },
}

/** Swift as a level 5 rogue, before the fighter level, when the fixture was read. */
const swiftAt5 = {
  ...swift,
  classes: [swift.classes![0]!],
  stats: {
    ...swift.stats!,
    maxHp: 28,
    proficiencies: {
      ...swift.stats!.proficiencies!,
      armor: ['light' as const],
      weapons: swift.stats!.proficiencies!.weapons!.filter((weapon) => weapon !== 'martial'),
    },
    abilities: swift.stats!.abilities.filter(
      ({ key }) => !['archery', 'second-wind', 'longbow'].includes(key),
    ),
  },
}

describe('reading a D&D Beyond sheet', () => {
  it('sums scores, hit points and training from the choices the sheet stores', () => {
    const build = readSheet(sheetOf(cassianSheet))
    expect(build.classes).toEqual([
      { class: 'warlock', subclass: 'Great Old One Patron', level: 5 },
    ])
    expect(build.scores).toEqual({ str: 8, dex: 15, con: 16, int: 11, wis: 10, cha: 18 })
    expect(build.maxHp).toBe(43)
    expect(build.saves).toEqual({ wis: 'proficient', cha: 'proficient' })
    expect(build.armor).toEqual(['light'])
    expect(build.namedProficiencies).toEqual(['Forgery Kit'])
  })

  it('reads spells with what grants them and their free casts', () => {
    const spells = readSheet(sheetOf(cassianSheet)).spells
    expect(spells.find((spell) => spell.name === 'Hex')).toEqual({
      name: 'Hex',
      level: 1,
      class: 'warlock',
      granted: false,
    })
    expect(spells.find((spell) => spell.name === 'Clairvoyance')?.granted).toBe(true)
    expect(spells.find((spell) => spell.name === 'Mage Armor')?.free).toBe('at will')
  })

  it('gives features their limited uses, and leaves out bookkeeping and later levels', () => {
    const features = readSheet(sheetOf(cassianSheet)).features
    expect(features.find((feature) => feature.name === 'Lucky')?.uses).toEqual({
      uses: 3,
      recharge: 'Long rest',
    })
    expect(features.find((feature) => feature.name === 'Magical Cunning')?.uses).toEqual({
      uses: 1,
      recharge: 'Long rest',
    })
    const names = features.map((feature) => feature.name)
    expect(names).not.toContain('Core Warlock Traits')
    expect(names).not.toContain('Clairvoyant Combatant')
    expect(names).not.toContain('Charlatan Ability Score Improvements')
  })

  it('reads expertise, senses and single weapons', () => {
    const build = readSheet(sheetOf(swiftSheet))
    expect(build.skills.stealth).toBe('expert')
    expect(build.senses).toEqual({ darkvision: 60 })
    expect(build.namedProficiencies).toContain('Crossbow, Hand')
    expect(build.itemSpells).toEqual(['Alter Self'])
  })

  it('gives a class taken later no saves and no heavy armor', () => {
    const sheet = sheetOf(swiftSheet)
    const coreTraits = 1
    sheet.classes.push({
      id: 2,
      level: 1,
      isStartingClass: false,
      definition: { name: 'Fighter' },
      classFeatures: [{ definition: { id: coreTraits, name: 'Core Fighter Traits' } }],
    })
    sheet.modifiers.class!.push(
      ...[
        'strength-saving-throws',
        'constitution-saving-throws',
        'heavy-armor',
        'medium-armor',
      ].map((subType) => ({ type: 'proficiency', subType, componentId: coreTraits })),
    )
    const build = readSheet(sheet)
    expect(build.saves).toEqual({ dex: 'proficient', int: 'proficient' })
    expect(build.armor).toEqual(['light', 'medium'])
  })

  it('says a sheet is not public when D&D Beyond refuses it', () => {
    const refused = {
      id: 0,
      success: false,
      message: 'An unexpected error has occurred',
      data: { serverMessage: 'Unauthorized Access Attempt.', errorCode: '7e4cb11' },
    }
    const error = (() => {
      try {
        parseSheetResponse(refused)
      } catch (thrown) {
        return thrown
      }
    })()
    expect(error).toBeInstanceOf(SheetUnavailable)
    expect((error as SheetUnavailable).reason).toBe('private')
  })

  it('reports a changed format instead of guessing', () => {
    expect(() => parseSheetResponse({ success: true, data: { stats: 'no' } })).toThrow(
      /format changed/,
    )
  })

  it('finds the character-service address from the sheet link', () => {
    expect(characterServiceUrl('https://www.dndbeyond.com/characters/167740681')).toBe(
      'https://character-service.dndbeyond.com/character/v5/character/167740681',
    )
    expect(characterServiceUrl('https://example.com/sheet')).toBeUndefined()
  })
})

describe('drafting the import into a PC', () => {
  it('changes nothing when the data already matches the sheet', () => {
    for (const [pc, sheet] of [
      [cassianAt5, cassianSheet],
      [swiftAt5, swiftSheet],
    ] as const) {
      const draft = draftImport(record(pc), readSheet(sheetOf(sheet)), catalog)
      expect(draft.edits).toEqual([])
      expect(draft.toWrite).toEqual([])
    }
  })

  it('lists names the library lacks instead of inventing refs', () => {
    const draft = draftImport(record(cassianAt5), readSheet(sheetOf(cassianSheet)), catalog)
    expect(draft.unmatched.spells).toEqual(['Mind Sliver (cantrip, Warlock)'])
    const swiftDraft = draftImport(record(swiftAt5), readSheet(sheetOf(swiftSheet)), catalog)
    expect(swiftDraft.unmatched.proficiencies).toEqual(['Weighted Chain', 'Bola'])
  })

  it('keeps languages learnt off the sheet', () => {
    const draft = draftImport(record(cassianAt5), readSheet(sheetOf(cassianSheet)), catalog)
    expect(draft.kept).toEqual([
      'Language Sylvan (not on the sheet)',
      'Language Undercommon (not on the sheet)',
    ])
  })

  it('shows only the changes of a level-up', () => {
    const sheet = sheetOf(cassianSheet)
    sheet.classes[0]!.level = 6
    sheet.baseHitPoints += 5
    sheet.classSpells[0]!.spells.push({
      definition: { name: 'Fly', level: 3 },
      usesSpellSlot: true,
    })
    const draft = draftImport(record(cassianAt5), readSheet(sheet), catalog)
    const spellCount = cassianAt5.stats.spells!.length
    expect(draft.edits).toEqual([
      {
        op: 'set',
        path: ['classes', 0],
        value: { class: 'warlock', subclass: 'Great Old One Patron', level: 6 },
        expected: { class: 'warlock', subclass: 'Great Old One Patron', level: 5 },
      },
      { op: 'set', path: ['stats', 'maxHp'], value: 51, expected: 43 },
      {
        op: 'set',
        path: ['stats', 'spells', spellCount],
        value: { spell: { ref: 'spell', key: 'fly' }, class: 'warlock' },
        expected: undefined,
      },
    ])
    expect(draft.changes).toEqual([
      'Warlock level 5 → 6',
      'Max HP 43 → 51',
      'Spell added: Fly (Warlock)',
    ])
    expect(draft.toWrite.map(({ kind, name, source }) => `${kind} ${name} ${source}`)).toEqual([
      'spell Fly Warlock',
      'feature Clairvoyant Combatant Warlock 6',
    ])
    expect(abilityBrief('Cassian Veyl', draft.toWrite[0]!)).toContain('libraryRefs.spells.fly')
  })

  it('removes a spell the sheet dropped, and keeps the ability that wrote it out', () => {
    const sheet: DdbSheet = sheetOf(cassianSheet)
    sheet.classSpells[0]!.spells = sheet.classSpells[0]!.spells.filter(
      (spell) => spell.definition.name !== 'Hex',
    )
    const draft = draftImport(record(cassianAt5), readSheet(sheet), catalog)
    const at = cassianAt5.stats.spells!.findIndex((entry) => entry.spell.key === 'hex')
    expect(draft.edits).toEqual([
      {
        op: 'remove',
        path: ['stats', 'spells', at],
        expected: { spell: { ref: 'spell', key: 'hex' }, class: 'warlock', ability: 'hex' },
      },
    ])
    expect(draft.changes[0]).toMatch(/Spell removed: Hex \(its ability `hex` stays/)
  })

  it('updates limited uses on the ability that writes a feature out', () => {
    const sheet = sheetOf(swiftSheet)
    const luck = Object.values(sheet.actions)
      .flatMap((list) => list ?? [])
      .find((action) => action.name === 'Luck Points')!
    luck.limitedUse = { ...luck.limitedUse, useProficiencyBonus: false, maxUses: 4 }
    const draft = draftImport(record(swiftAt5), readSheet(sheet), catalog)
    const at = swiftAt5.stats.abilities.findIndex((ability) => ability.key === 'lucky')
    expect(draft.edits).toEqual([
      { op: 'set', path: ['stats', 'abilities', at, 'uses'], value: 4, expected: 3 },
    ])
  })
})
