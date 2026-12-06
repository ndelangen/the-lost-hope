import { describe, expect, it } from 'vitest'

import { refs } from '#/data/generated/refs'
import { create as createArc } from '#/definitions/arc'
import { create as createScene } from '#/definitions/scene'
import { create as createTable } from '#/definitions/table'

import { sourceLocationParent, sourceLocationType } from './dm-campaign'
import {
  groupScenesByArc,
  groupScenesByPlace,
  placeGroupIndex,
  placeTrail,
  scenesInRunningOrder,
  trailBelow,
} from './dm-scenes-overview'

const scene = (name: string, location: typeof refs.locations.nimbus) =>
  createScene({ name, location, setup: [['Setup.']] })

const scenes = {
  stables: scene('Wolfie wants solid ground', refs.locations.skynet_s_second_best_inn),
  harbour: scene('Stealing a ship', refs.locations.nimbus),
  game: scene("The Fiddler's next game", refs.locations.skynet),
}
const sceneRef = (key: keyof typeof scenes) => ({ ref: 'scene', key }) as const

const arcs = {
  fiddler: createArc({
    name: 'The Fiddler',
    icon: 'gi/GiViolin',
    direction: [['Who is the dealer?']],
    plots: [{ name: 'Another game', scene: sceneRef('game') }],
  }),
}

const groupOf = (location: typeof refs.locations.nimbus) => {
  const trail = placeTrail(location, sourceLocationParent)
  return trail[placeGroupIndex(trail, sourceLocationType)]!.key
}

const table = createTable({ likely: [sceneRef('game'), sceneRef('stables')] })
const all = scenesInRunningOrder({ table, scenes, arcs, parentOf: sourceLocationParent })

describe('DM scenes overview', () => {
  it('lists every scene once, the selection first, numbered in running order', () => {
    expect(all.map((item) => [item.position, item.key, item.likely])).toEqual([
      [1, 'game', true],
      [2, 'stables', true],
      [3, 'harbour', false],
    ])
  })

  it('puts past scenes first, flagged and numbered apart from the scenes ahead', () => {
    const played = createTable({ past: [sceneRef('stables')], likely: [sceneRef('game')] })
    const order = scenesInRunningOrder({
      table: played,
      scenes,
      arcs,
      parentOf: sourceLocationParent,
    })
    expect(order.map((item) => [item.key, item.past, item.position])).toEqual([
      ['stables', true, 1],
      ['game', false, 1],
      ['harbour', false, 2],
    ])
  })

  it('flags scenes ready for a later session and runs them after the selection', () => {
    const waiting = createTable({ likely: [sceneRef('game')], ready: [sceneRef('harbour')] })
    const order = scenesInRunningOrder({
      table: waiting,
      scenes,
      arcs,
      parentOf: sourceLocationParent,
    })
    expect(order.map((item) => [item.key, item.likely, item.ready])).toEqual([
      ['game', true, false],
      ['harbour', false, true],
      ['stables', false, false],
    ])
  })

  it('traces a place from its region down, leaving out the world', () => {
    expect(
      placeTrail(refs.locations.skynet_s_second_best_inn, sourceLocationParent).map((l) => l.key),
    ).toEqual(['three_sky_kingdoms', 'skynet', 'skynet_s_second_best_inn'])
  })

  it('groups by arc in running order, with unlinked scenes last', () => {
    expect(
      groupScenesByArc(all).map((group) => [group.arc?.key, group.scenes.map((s) => s.key)]),
    ).toEqual([
      ['fiddler', ['game']],
      [undefined, ['stables', 'harbour']],
    ])
  })

  it('groups towns with the region around them and keeps the rest as the detail', () => {
    const groups = groupScenesByPlace(all, sourceLocationType)
    expect(groups.map((group) => [group.place.key, group.scenes.map((s) => s.key)])).toEqual([
      ['three_sky_kingdoms', ['game', 'stables', 'harbour']],
    ])
    const stables = groups[0]!.scenes[1]!
    expect(trailBelow(stables, refs.locations.three_sky_kingdoms).map((l) => l.key)).toEqual([
      'skynet',
      'skynet_s_second_best_inn',
    ])
  })

  it('groups at the smallest region around a town, or the outermost one out in the wild', () => {
    expect(groupOf(refs.locations.fajanet_guildhall)).toBe('reve')
    expect(groupOf(refs.locations.rustmoor_guildhall_job_board)).toBe('the_old_battlefield')
    expect(groupOf(refs.locations.thornwall_maze)).toBe('the_old_battlefield')
    expect(groupOf(refs.locations.the_grand_hall)).toBe('the_marshal_s_waters')
  })

  it('lists a scene under each place it may happen, but not under a place that only holds it', () => {
    const either = {
      delivery: createScene({
        name: 'A box from home',
        location: refs.locations.skynet_s_second_best_inn,
        alternateLocations: [refs.locations.rustmoor, refs.locations.three_sky_kingdoms],
        setup: [['Setup.']],
      }),
    }
    const order = scenesInRunningOrder({
      table: createTable({}),
      scenes: either,
      arcs: {},
      parentOf: sourceLocationParent,
    })
    const groups = groupScenesByPlace(order, sourceLocationType)
    expect(groups.map((group) => [group.place.key, group.scenes.map((s) => s.key)])).toEqual([
      ['three_sky_kingdoms', ['delivery']],
      ['the_old_battlefield', ['delivery']],
    ])
    expect(trailBelow(order[0]!, refs.locations.the_old_battlefield).map((l) => l.key)).toEqual([
      'rustmoor',
    ])
  })
})
