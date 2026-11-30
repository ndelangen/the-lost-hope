import { existsSync } from 'node:fs'
import { join } from 'node:path'

import sharp from 'sharp'
import { describe, expect, it } from 'vitest'

import beasts from '../src/data/beasts/_index'
import items from '../src/data/items/_index'
import locations from '../src/data/locations/_index'
import npcs from '../src/data/npcs/_index'
import pcs from '../src/data/pcs/_index'
import { DEFAULT_AVATAR } from '../src/definitions/media'
import { responsiveImageFor } from '../src/lib/public-media'
import { RESPONSIVE_IMAGE_SOURCES } from './image-sources'

const avatars = [
  ...new Set([
    DEFAULT_AVATAR,
    ...[...Object.values(pcs), ...Object.values(npcs), ...Object.values(beasts)].map(
      (entity) => entity.avatar,
    ),
    ...Object.values(items).flatMap((item) => (item.avatar ? [item.avatar] : [])),
    ...Object.values(pcs).flatMap((pc) =>
      (pc.previousPortraits ?? []).map((portrait) => portrait.url),
    ),
    ...[...Object.values(npcs), ...Object.values(beasts)].flatMap((entity) =>
      (entity.previousPortraits ?? []).map((portrait) => portrait.url),
    ),
    ...[...Object.values(beasts), ...Object.values(locations)].flatMap((entity) =>
      (entity.additionalPortraits ?? []).map((portrait) => portrait.url),
    ),
  ]),
]

describe('avatar assets', () => {
  it('keeps both of Wolfie’s forms available and the pup portrait primary', () => {
    expect(beasts.wolfie.avatar).toBe('/assets/npcs/wolfie.webp')
    expect(beasts.wolfie.additionalPortraits).toContainEqual(
      expect.objectContaining({ url: '/assets/beasts/wolfie-upright.webp' }),
    )
  })

  // A registered avatar's original was checked square when media:sync resized it; its size list
  // records the original's dimensions and every delivered candidate.
  it.each(avatars.filter((avatar) => responsiveImageFor(avatar)))(
    'delivers a square avatar: %s',
    (avatar) => {
      const delivery = responsiveImageFor(avatar)!
      expect(delivery.width).toBe(delivery.height)
      expect(delivery.candidates.every((candidate) => candidate.width === candidate.height)).toBe(
        true,
      )
    },
  )

  // Remote images must have a pipeline source so their dimensions can be validated first.
  it.each(avatars.filter((avatar) => !responsiveImageFor(avatar)))(
    'keeps an unregistered avatar local and square: %s',
    async (avatar) => {
      expect(avatar.startsWith('/')).toBe(true)
      const publicPath = join(process.cwd(), 'public', avatar)
      const path = existsSync(publicPath)
        ? publicPath
        : join(process.cwd(), 'public', DEFAULT_AVATAR)
      const metadata = await sharp(path).metadata()
      expect(metadata.width).toBe(metadata.height)
    },
  )

  it.each(RESPONSIVE_IMAGE_SOURCES.filter((source) => avatars.includes(source.logicalSource)))(
    'registers $id as a validated responsive avatar',
    (source) => {
      expect(source.role).toBe('avatar')
      expect(responsiveImageFor(source.logicalSource)).toBeDefined()
    },
  )
})
