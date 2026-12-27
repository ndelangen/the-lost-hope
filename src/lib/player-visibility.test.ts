import { describe, expect, it } from 'vitest'

import { refs } from '#/data/generated/refs'
import type { EntityKind } from '#/definitions/kind'
import { contentToText, getEntity, resolveRef } from '#/lib/campaign'
import { SOURCE_REGISTRIES } from '#/lib/campaign-registries'

import { DM_FIELDS, playerVisibleKeys, stripDmFields } from './player-visibility'

const EMPTY = {
  beast: {},
  pc: {},
  npc: {},
  location: {},
  event: {},
  session: {},
  quest: {},
  organization: {},
  item: {},
  effect: {},
  card: {},
  game: {},
  vehicle: {},
} satisfies Record<EntityKind, Record<string, object>>

const ref = <K extends EntityKind>(kind: K, key: string) => ({ ref: kind, key })

describe('player visibility', () => {
  const registries = {
    ...EMPTY,
    pc: { jim: { name: 'Jim' } },
    quest: { jims_past: { name: "Jim's past" } },
    session: { s1: { name: 'Session 1', events: [ref('event', 'played')] } },
    event: {
      played: {
        name: 'Played',
        location: ref('location', 'tavern'),
        notes: [['Met ', ref('npc', 'met'), ' after ', ref('event', 'offscreen')]],
        background: [['Secretly watched by ', ref('npc', 'watcher')]],
      },
      offscreen: { name: 'Off-screen', notes: [['', ref('npc', 'villain'), ' moves.']] },
    },
    npc: { met: {}, watcher: {}, villain: {}, unmet: {} },
    vehicle: {
      ferry: {
        armament: [{ ammunition: ref('item', 'shot') }],
        notes: [['', ref('item', 'mop')]],
        background: [['', ref('item', 'secret')]],
      },
      galleon: { notes: [['', ref('item', 'unseen')]] },
    },
    item: { shot: {}, mop: {}, secret: {}, unseen: {} },
    location: {
      world: {},
      city: { parent: ref('location', 'world') },
      tavern: { parent: ref('location', 'city'), aboard: ref('vehicle', 'ferry') },
      elsewhere: { parent: ref('location', 'world') },
    },
  }
  const visible = playerVisibleKeys(registries)

  it('always shows PCs, sessions and quests', () => {
    expect([...visible.pc]).toEqual(['jim'])
    expect([...visible.session]).toEqual(['s1'])
    expect([...visible.quest]).toEqual(['jims_past'])
  })

  it('shows events listed in a session and keeps off-screen events hidden', () => {
    expect([...visible.event]).toEqual(['played'])
  })

  it('introduces records through played events only, never through background or other events', () => {
    expect([...visible.npc]).toEqual(['met'])
  })

  it('shows public map landmarks without an encounter and reveals their ancestors', () => {
    const withLandmark = {
      ...registries,
      location: {
        ...registries.location,
        ferry: { parent: ref('location', 'elsewhere'), publicMapLandmark: true },
        hidden: { parent: ref('location', 'elsewhere') },
      },
    }
    expect([...playerVisibleKeys(withLandmark).location].toSorted()).toEqual([
      'city',
      'elsewhere',
      'ferry',
      'tavern',
      'world',
    ])
  })

  it('shows the parents of a visible location', () => {
    expect([...visible.location].toSorted()).toEqual(['city', 'tavern', 'world'])
  })

  it('shows the vehicle a visible location is aboard', () => {
    expect([...visible.vehicle]).toEqual(['ferry'])
  })

  it('shows the items a visible vehicle names, never those of its background or an unmet one', () => {
    expect([...visible.item].toSorted()).toEqual(['mop', 'shot'])
  })

  it('removes the DM fields of each kind', () => {
    expect(stripDmFields('npc', { name: 'X', motivations: [], background: [], notes: [] })).toEqual(
      {
        name: 'X',
        notes: [],
      },
    )
    expect(DM_FIELDS.session).toEqual([])
  })
})

describe('player campaign', () => {
  it('keeps background out of player records while the source keeps it', () => {
    expect(SOURCE_REGISTRIES.pc.fix.background).toBeDefined()
    expect(getEntity('pc', 'fix')?.data).not.toHaveProperty('background')
    expect(resolveRef(refs.events.n2_e059)?.data).not.toHaveProperty('background')
  })

  it('shows Cassian’s ring without the previous DM’s item rules', () => {
    const ring = getEntity('item', 'ring-of-hunger')?.data
    const rules = contentToText(SOURCE_REGISTRIES.item.ring_of_hunger.background ?? [])

    expect(contentToText(ring?.notes ?? [])).toContain('requires attunement')
    expect(ring).not.toHaveProperty('background')
    expect(contentToText(ring?.notes ?? [])).not.toMatch(
      /Feeding the Wolf|Blood Frenzy|Remove Curse/,
    )
    expect(rules).toContain('Feeding the Wolf')
    expect(rules).toContain('Blood Frenzy')
    expect(rules).toContain('Remove Curse')
  })

  it('keeps undiscovered memberships out of player records', () => {
    expect(SOURCE_REGISTRIES.pc.fix.secretMemberships).toHaveLength(1)
    expect(getEntity('pc', 'fix')?.data).not.toHaveProperty('secretMemberships')
  })

  it('hides records the party has not met yet', () => {
    expect(SOURCE_REGISTRIES.npc.knukkles).toBeDefined()
    expect(getEntity('npc', 'knukkles')).toBeUndefined()
    expect(getEntity('location', 'night-mothers-church')).toBeUndefined()
    expect(getEntity('location', 'temple-of-the-watchers')).toBeUndefined()
  })
})

describe('PC stat blocks', () => {
  it('stay out of the player view', () => {
    const pc = { name: 'Devan', stats: { ac: 21, maxHp: 60 } }
    expect(stripDmFields('pc', pc)).toEqual({ name: 'Devan' })
  })
})
