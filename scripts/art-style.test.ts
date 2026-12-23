import { expect, test } from 'vitest'

import { getRecord } from '#/lib/campaign-knowledge'
import { REGISTRIES, SOURCE_REGISTRIES } from '#/lib/campaign-registries'

import { artStyleBrief } from './art-style'

test('a scene keeps its house style and adds the ship’s current measurements and views', () => {
  const ship = SOURCE_REGISTRIES.vehicle.little_purple
  const style = artStyleBrief('illustration')
  const brief = artStyleBrief('illustration', ship.slug)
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
  expect(() => artStyleBrief('vehicle', 'unknown-vessel')).toThrow('Unknown vehicle')
})

test('the campaign server can read drawing choices without giving them to players', () => {
  expect(getRecord('vehicle:little_purple')).toContain('Clear height under beams')
  expect(getRecord('vehicle:little_purple', false)).not.toContain('Clear height under beams')
  expect(REGISTRIES.vehicle.little_purple).not.toHaveProperty('artReference')
})
