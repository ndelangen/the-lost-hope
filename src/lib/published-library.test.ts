import { expect, test } from 'vitest'

import imageSources from '../../scripts/library-image-sources.json'
import {
  browseLibrary,
  getLibraryEntry,
  isLibraryType,
  librarySearch,
  loadLibrarySearch,
} from './published-library'
import { libraryRecords, loadAllLibraryDetails } from './published-library-data'

// These tests read printed text across the whole catalog.
await loadAllLibraryDetails()
await loadLibrarySearch(true)

test('player browse, search, and direct entry share the same visibility rules', () => {
  expect(browseLibrary(false).map(({ type }) => type)).not.toContain('ideas')
  expect(browseLibrary(false, 'wax on the bell', 'ideas')).toEqual([])
  expect(getLibraryEntry('ideas', 'the-bell-was-muffled-between-strikes', false)).toBeUndefined()
  expect(getLibraryEntry('monsters', 'wolf', false)?.sections).toEqual([])
})

test('DM search finds hidden text and the selected printing controls the mechanics', () => {
  expect(browseLibrary(true, 'Pack Tactics', 'monsters').map(({ slug }) => slug)).toContain('wolf')
  // A converted printing is found by its typed abilities.
  expect(browseLibrary(true, 'Web Walker', 'monsters').map(({ slug }) => slug)).toContain(
    'giant-wolf-spider',
  )
  expect(
    getLibraryEntry('ideas', 'the-bell-was-muffled-between-strikes', true)?.sections,
  ).toHaveLength(1)
  expect(
    getLibraryEntry('monsters', 'wolf', true, 'srd-5-2-1')?.selected.typed?.publication.key,
  ).toBe('srd_5_2_1')
  expect(
    getLibraryEntry('monsters', 'wolf', true, 'srd-5-1')?.selected.typed?.publication.key,
  ).toBe('srd_5_1')
  // Beasts are creatures now: one entry, grouped as a beast.
  expect(isLibraryType('beasts')).toBe(false)
  expect(getLibraryEntry('monsters', 'wolf', true)?.groups).toEqual(['Beast'])
  expect(getLibraryEntry('monsters', 'wolf', true, 'unknown')).toBeUndefined()
})

test('name search favors exact matches and stock can be filtered by shop', () => {
  expect(browseLibrary(false, 'torch', 'items')[0]?.slug).toBe('torch')
  expect(browseLibrary(false, 'torch', 'items', { group: 'General store' })[0]?.slug).toBe('torch')
  expect(
    browseLibrary(false, 'torch', 'items', { group: 'Emporium' }).map(({ slug }) => slug),
  ).not.toContain('torch')
  expect(getLibraryEntry('items', 'torch', false)?.price).toBe('1 cp')
})

test('every published image has a registered original and each entry has a unique printing path', () => {
  const sources = new Set(imageSources.map(({ logicalSource }) => logicalSource))
  const missingImages = libraryRecords().flatMap((entry) =>
    [...(entry.art ?? []), ...entry.printings.flatMap(({ art }) => art ?? [])].flatMap(({ file }) =>
      sources.has(file) ? [] : [file],
    ),
  )
  const invalidPrintings = libraryRecords().filter(
    ({ printings }) =>
      printings.length === 0 || printings.length !== new Set(printings.map(({ id }) => id)).size,
  )
  expect(missingImages).toEqual([])
  expect(invalidPrintings).toEqual([])
})

test('every entry but a rule shows a picture on its card and its page', () => {
  // Some pictures sit on a later printing only, such as Dhampir's on Grim Hollow.
  const cards = browseLibrary(true).filter(({ type, art }) => type !== 'rules' && !art)
  const pages = libraryRecords()
    .filter(({ type, slug }) => type !== 'rules' && !getLibraryEntry(type, slug, true)?.art.length)
    .map(({ type, slug }) => type + '/' + slug)
  expect(cards.map(({ type, slug }) => type + '/' + slug)).toEqual([])
  expect(pages).toEqual([])
})

test('bare dm opts in and valid page numbers survive the URL', () => {
  expect(librarySearch({ dm: '' }).dm).toBe(true)
  expect(librarySearch({ dm: false }).dm).toBeUndefined()
  expect(librarySearch({}).dm).toBeUndefined()
  expect(librarySearch({ page: 2 }).page).toBe(2)
  expect(librarySearch({ page: -2 }).page).toBeUndefined()
})

test('playable species expose traits while NPC hooks stay in the DM view', () => {
  const player = getLibraryEntry('species', 'halfling', false)!
  const dm = getLibraryEntry('species', 'halfling', true)!
  expect(player.sections.map(({ title }) => title)).toContain('Species traits')
  expect(player.sections.map(({ title }) => title)).not.toContain('Original NPC · Pell Reedgate')
  expect(dm.sections.map(({ title }) => title)).toContain('Original NPC · Pell Reedgate')
  expect(browseLibrary(false, 'Pell Reedgate')).toEqual([])
  expect(browseLibrary(true, 'Pell Reedgate').map(({ slug }) => slug)).toContain('halfling')
  expect(getLibraryEntry('npcs', 'tesk-reedmark', false)).toBeUndefined()
  expect(
    getLibraryEntry('npcs', 'tesk-reedmark', true)?.sections.map(({ title }) => title),
  ).toContain('Hook')
}, 15_000)

test('a summon keeps its printings and its forms’ portraits on one card', () => {
  const insect = getLibraryEntry('monsters', 'giant-insect', true)!
  expect(insect.printings.map(({ label }) => label)).toEqual(['SRD 5.2.1', 'Player’s Handbook'])
  // Its forms are options on the stat block now; their art stays with the creature.
  expect(insect.art.map(({ file }) => file)).toEqual(
    expect.arrayContaining([expect.stringContaining('giant-insect-centipede')]),
  )
  expect(getLibraryEntry('monsters', 'giant-insect-centipede', true)).toBeUndefined()
})

test('preserves older beast mechanics as DM content under their own publication', () => {
  const bison = getLibraryEntry('monsters', 'bison', true)!
  expect(bison.selected.edition).toBe('3.5 edition')
  expect(bison.selected.label).toBe('Revised v3.5 SRD (Monsters)')
  expect(bison.sections.map(({ title }) => title)).toContain('Full attack')
  expect(getLibraryEntry('monsters', 'bison', false)?.sections).toEqual([])
})

test('keeps an existing default portrait ahead of its staged alternates', () => {
  const wolf = getLibraryEntry('monsters', 'wolf', true, 'srd-5-1')!
  const result = browseLibrary(false, 'wolf', 'monsters').find(({ slug }) => slug === 'wolf')
  expect(wolf.art[0]?.file).toBe('/assets/library/beasts/wolf.webp')
  expect(result?.art?.file).toBe(wolf.art[0]?.file)
  expect(new Set(wolf.art.map(({ file }) => file)).size).toBe(wolf.art.length)
})

test('uses the existing fifth-edition glossary for compatible staged printings', () => {
  const kappu = getLibraryEntry('monsters', 'kappu', true, 'printing-a5d8a5c4bfbf54098523398e')!
  expect(kappu.selected.edition).toBe('2014 fifth edition compatible')
  expect(kappu.selected.glossary).toBe('srd-5-1')
})

test('retains incomplete printings with their status, hold notes, and existing art', () => {
  const dm = getLibraryEntry('monsters', 'axolotl-giant', true)!
  expect(dm.selected.status).toBe('Incomplete')
  expect(dm.sections.map(({ title }) => title)).toContain('Source hold')
  expect(dm.art.length).toBeGreaterThan(0)
  const player = getLibraryEntry('monsters', 'axolotl-giant', false)!
  expect(player.selected.status).toBeUndefined()
  expect(player.sections).toEqual([])
})

test('groups creatures by challenge rating and narrows them by type and habitat', () => {
  const swampUndead = browseLibrary(true, undefined, 'monsters', {
    group: 'CR 1',
    creatureType: 'Undead',
    habitat: 'Swamp',
  })
  expect(swampUndead.length).toBeGreaterThan(0)
  expect(new Set(swampUndead.map(({ group }) => group))).toEqual(new Set(['CR 1']))
  const all = browseLibrary(true, undefined, 'monsters')
  expect(all[0]?.group).toBe('CR 0')
  expect(all.at(-1)?.group).toBe('No challenge rating')
})

test('sorts creatures by challenge rating either way, or by name under initials', () => {
  const descending = browseLibrary(true, undefined, 'monsters', { sort: 'cr-desc' })
  expect(descending[0]?.group).toBe('CR 30')
  expect(descending.at(-1)?.group).toBe('No challenge rating')
  const named = browseLibrary(true, undefined, 'monsters', { sort: 'name' })
  const names = named.map(({ name }) => name)
  expect(names).toEqual(names.toSorted((left, right) => left.localeCompare(right)))
  expect(named.find(({ slug }) => slug === 'wolf')?.group).toBe('W')
})
