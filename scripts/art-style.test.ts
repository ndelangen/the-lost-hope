import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'

import { expect, test } from 'vitest'

import { getRecord } from '#/lib/campaign-knowledge'
import { REGISTRIES, SOURCE_REGISTRIES } from '#/lib/campaign-registries'

import { artStyleBrief, briefFiles } from './art-style'
import { portraitInputs, registerPortrait, setFirstPortrait } from './dm-authoring'

test('a scene keeps its house style and adds the ship’s current measurements and views', () => {
  const ship = SOURCE_REGISTRIES.vehicle.little_purple
  const style = artStyleBrief('illustration')
  const brief = artStyleBrief('illustration', { vehicles: [ship.slug] })
  expect(style?.vehicles).toEqual([])
  expect(brief?.hullComparisons).toEqual([])
  expect(brief?.references).toEqual(style?.references)
  const subject = brief?.vehicles[0]
  expect(subject?.model?.file).toMatch(/assets\/models\/little-purple\.glb$/)
  expect(subject?.from).toContain('refs.events.n2_e232')
  expect(subject?.armament).toEqual([
    expect.stringContaining('4 cannons'),
    expect.stringContaining('1 boarding cannon'),
  ])
  expect(subject?.metres).toMatchObject({
    'Closed ball diameter': 1.5,
    'Clear bore diameter': 1.56,
    'Barrel outside diameter': 1.8,
  })
  expect(subject?.views.map(({ file }) => file)).toEqual(
    expect.arrayContaining([
      expect.stringMatching(/upper\.webp$/),
      expect.stringMatching(/lower\.webp$/),
      expect.stringMatching(/boarding-ball-loading\.webp$/),
    ]),
  )
  expect(() => artStyleBrief('vehicle', { vehicles: [ship.slug, 'unknown-vessel'] })).toThrow(
    'Unknown vehicle',
  )
  expect(() => artStyleBrief('vehicle', { vehicles: [ship.slug, ship.slug] })).toThrow(
    'Duplicate vehicle',
  )
})

test('a joint shot keeps the ships in order and distinguishes the estimated hull from the refit', () => {
  const sub = SOURCE_REGISTRIES.vehicle.caves_of_steel_subship
  const purple = SOURCE_REGISTRIES.vehicle.little_purple
  const brief = artStyleBrief('illustration', { vehicles: [sub.slug, purple.slug] })!
  const [large, small] = brief.vehicles
  expect(large.hull).toEqual({ length: 132, beam: 22, source: 'estimated' })
  expect(sub.size).toBeUndefined()
  expect(large.from).toBeUndefined()
  expect(large.model?.file).toMatch(/assets\/models\/caves-of-steel-subship\.glb$/)
  expect(large.views[0].file).toMatch(/a-fleet-on-an-empty-sea-subship\.webp$/)
  expect(large.metres['Work deck rail height']).toBe(1.125)
  expect(small.hull).toEqual({ length: 34, beam: 9, source: 'recorded' })
  expect(small.from).toContain('refs.events.n2_e232')
  expect(brief.hullComparisons).toEqual([expect.stringMatching(/3\.88 times.*estimated/)])
  expect(brief.guide).toContainEqual(expect.stringContaining('crew height'))
  expect(brief.references).toEqual(artStyleBrief('illustration')?.references)
})

test('the download includes every ship model and view along with the requested crew portrait', () => {
  const brief = artStyleBrief('illustration', {
    vehicles: ['little-purple', 'caves-of-steel-subship'],
    cast: 'npc:caves_of_steel_fisher',
  })!
  const files = briefFiles(brief)
  expect(files.map(({ file }) => path.basename(file))).toEqual(
    expect.arrayContaining([
      'little-purple.glb',
      'caves-of-steel-subship.glb',
      'upper.webp',
      'a-fleet-on-an-empty-sea-subship.webp',
      'caves-of-steel-fisher-portrait.webp',
    ]),
  )
})

test('the DM can stage an unrevealed crew without putting the art reference in the player archive', () => {
  const brief = artStyleBrief('illustration', {
    vehicles: ['caves-of-steel-subship'],
    cast: 'npc:caves_of_steel_fisher,pc:devan',
    portraitDay: 24,
  })!
  expect(brief.cast?.[0].portrait?.file).toMatch(/caves-of-steel-fisher-portrait\.webp$/)
  expect(brief.cast?.[0].dmOnly).toBe(true)
  expect(brief.cast?.[1].dmOnly).toBe(false)
  expect(brief.vehicles[0].dmOnly).toBe(true)
  expect(getRecord('vehicle:caves_of_steel_subship')).toContain('Work deck rail height')
  expect(getRecord('vehicle:caves_of_steel_subship', false)).not.toContain('Work deck rail height')
  expect(REGISTRIES.vehicle.caves_of_steel_subship).toBeUndefined()
})

test('a scene pairs the cast with local rigs in shot order and keeps the style examples separate', ({
  onTestFinished,
}) => {
  const directory = mkdtempSync(path.join(tmpdir(), 'hero-figures-'))
  onTestFinished(() => rmSync(directory, { recursive: true, force: true }))
  const figures = ['auren', 'devan', 'swift_starblade'].map((key) => ({
    record: `pc:${key}`,
    height_m: key === 'swift_starblade' ? 1.8 : 1.95,
    blender_file: `${key}.blend`,
    glb: `${key}.glb`,
  }))
  writeFileSync(
    path.join(directory, 'Scale.json'),
    JSON.stringify({ scene_units: 'metres', figures }),
  )
  for (const file of ['devan.blend', 'devan.glb', 'auren.glb'])
    writeFileSync(path.join(directory, file), 'rig')
  const brief = artStyleBrief('illustration', {
    vehicles: ['little-purple'],
    cast: 'pc:devan,pc:auren,pc:swift_starblade,pc:cassian_veyl',
    figuresDirectory: directory,
  })!
  expect(brief.references).toEqual(artStyleBrief('illustration')?.references)
  expect(brief.vehicles[0].model?.file).toMatch(/little-purple\.glb$/)
  expect(brief.cast?.map((member) => path.basename(member.portrait!.file))).toEqual([
    'devan.webp',
    'auren.jpg',
    'swift.jpg',
    'cassian.jpg',
  ])
  expect(brief.cast).toMatchObject([
    { model: path.join(directory, 'devan.blend'), scale: { metres: 2.1, source: 'recorded' } },
    { model: path.join(directory, 'auren.glb'), scale: { metres: 1.95, source: 'estimated' } },
    { model: undefined, scale: { metres: 1.8, source: 'estimated' } },
    { model: undefined, scale: undefined },
  ])
})

test('historical scenes use the event portrait rules even without the figure pack', () => {
  const options = {
    cast: 'pc:jim,npc:captain_garran,pc:revin_grumblefist',
    figuresDirectory: 'missing',
  }
  const cast = artStyleBrief('illustration', { ...options, portraitDay: 20 })?.cast
  expect(cast?.[0]?.portrait?.file).toMatch(/jim-kenku\.jpg$/)
  expect(cast?.[1]?.portrait?.file).toMatch(/captain-garran-portrait\.webp$/)
  expect(cast?.[2]?.portrait).toBeUndefined()
  expect(
    artStyleBrief('portrait', { ...options, portraitDay: 21 })?.cast?.[0]?.portrait?.file,
  ).toMatch(/jim\.jpg$/)
  expect(artStyleBrief('portrait', options)?.cast?.[0]?.portrait?.file).toMatch(/jim-ghost\.webp$/)
  expect(() => artStyleBrief('illustration', { ...options, portraitDay: 0 })).toThrow(
    'positive campaign day',
  )
  expect(() => artStyleBrief('illustration', { cast: 'pc:devin' })).toThrow('Unknown character')
  expect(() => artStyleBrief('illustration', { cast: 'pc:devan,pc:devan' })).toThrow('Duplicate')
})

test('a portrait repaint separates the subject from examples even if the style includes that NPC', () => {
  const style = artStyleBrief('portrait')!
  const references = style.references.map(({ name, file }) => ({ name, file, present: true }))
  const input = { guide: style.guide, references }
  const { identity, references: examples } = portraitInputs(
    input,
    SOURCE_REGISTRIES.npc.captain_garran.avatar,
  )
  expect(identity?.name).toBe('subject.webp')
  expect(identity?.file).toMatch(/captain-garran-portrait\.webp$/)
  expect(examples.map(({ file }) => file)).not.toContain(identity?.file)
  expect(examples).toHaveLength(references.length - 1)
  expect(portraitInputs(input).identity).toBeUndefined()
  expect(portraitInputs(input).references).toHaveLength(references.length)
})

test('a first portrait fills a missing or explicit placeholder without replacing a real avatar', () => {
  const first = "  avatar: '/assets/npcs/sailor.webp',"
  const name = "\n  name: 'Sailor',\n"
  expect(setFirstPortrait(name, '/assets/npcs/sailor.webp')).toBe(name + first + '\n')
  expect(setFirstPortrait('  avatar: DEFAULT_AVATAR,', '/assets/npcs/sailor.webp')).toBe(first)
  expect(() => setFirstPortrait(first, '/assets/npcs/other.webp')).toThrow('Could not set')
})

test('a failed portrait registration leaves the first install safe to retry', async ({
  onTestFinished,
}) => {
  const root = mkdtempSync(path.join(tmpdir(), 'first-portrait-'))
  onTestFinished(() => rmSync(root, { recursive: true, force: true }))
  const sources = path.join(root, 'scripts/image-sources.ts')
  const record = path.join(root, 'src/data/npcs/fixture.ts')
  const file = path.join(root, 'assets/images/content/npcs/fixture.webp')
  for (const target of [sources, record]) mkdirSync(path.dirname(target), { recursive: true })
  const registry = 'export const ORIGINAL_IMAGE_SOURCES: readonly ResponsiveImageSource[] = [\n]\n'
  const npc = "createNPC({\n  name: 'Fixture',\n})\n"
  writeFileSync(sources, registry)
  writeFileSync(record, npc)
  const image = Buffer.from('new portrait')
  await expect(
    registerPortrait(root, 'fixture', image, async () => {
      throw new Error('format failed')
    }),
  ).rejects.toThrow('format failed')
  expect(readFileSync(sources, 'utf8')).toBe(registry)
  expect(readFileSync(record, 'utf8')).toBe(npc)
  expect(existsSync(file)).toBe(false)
  await registerPortrait(root, 'fixture', image, async () => {})
  expect(readFileSync(record, 'utf8')).toContain("avatar: '/assets/npcs/fixture.webp'")
  expect(readFileSync(sources, 'utf8')).toContain('assets/images/content/npcs/fixture.webp')
  await expect(
    registerPortrait(root, 'fixture', Buffer.from('other'), async () => {}),
  ).rejects.toThrow('already uses')
  expect(readFileSync(file)).toEqual(image)
})

test('the campaign server can read drawing choices without giving them to players', () => {
  expect(getRecord('vehicle:little_purple')).toContain('Clear height under beams')
  expect(getRecord('vehicle:little_purple', false)).not.toContain('Clear height under beams')
  expect(REGISTRIES.vehicle.little_purple).not.toHaveProperty('artReference')
})
