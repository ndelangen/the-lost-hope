import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'

import { expect, test } from 'vitest'

import { getRecord } from '#/lib/campaign-knowledge'
import { REGISTRIES, SOURCE_REGISTRIES } from '#/lib/campaign-registries'

import { artStyleBrief } from './art-style'
import { portraitInputs, registerPortrait, setFirstPortrait } from './dm-authoring'

test('a scene keeps its house style and adds the ship’s current measurements and views', () => {
  const ship = SOURCE_REGISTRIES.vehicle.little_purple
  const style = artStyleBrief('illustration')
  const brief = artStyleBrief('illustration', { vehicle: ship.slug })
  expect(style?.vehicle).toBeUndefined()
  expect(brief?.references).toEqual(style?.references)
  const subject = brief?.vehicle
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
  expect(() => artStyleBrief('vehicle', { vehicle: 'unknown-vessel' })).toThrow('Unknown vehicle')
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
    vehicle: 'little-purple',
    cast: 'pc:devan,pc:auren,pc:swift_starblade,pc:cassian_veyl',
    figuresDirectory: directory,
  })!
  expect(brief.references).toEqual(artStyleBrief('illustration')?.references)
  expect(brief.vehicle?.model?.file).toMatch(/little-purple\.glb$/)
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
