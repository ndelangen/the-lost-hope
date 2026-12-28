import { describe, expect, it, vi } from 'vitest'

import { refs } from '#/data/generated/refs.ts'
import { Scene, SceneBeatFight, type SceneBeat } from '#/definitions/scene'
import * as campaign from '#/lib/dm-campaign'

import {
  fightParty,
  combatantPlans,
  encounterDifficulty,
  presetScenes,
  sceneAllies,
  sceneEnemies,
  sceneFights,
} from './dm-encounter'
import { emptyEncounter, fightKey } from './encounter'

const guard = { ref: 'npc', key: 'no-such-guard' } as const
const hound = { ref: 'beast', key: 'no-such-hound' } as const
const captive = { ref: 'npc', key: 'no-such-captive' } as const

const beat = (title: string, extra: Partial<SceneBeat> = {}): SceneBeat => ({
  title,
  lines: [{ do: [[title]] }],
  illustrations: [],
  outcomes: [],
  ...extra,
})

const scene = (beats: SceneBeat[]) =>
  Scene.safeParse({
    name: 'The keep',
    location: { ref: 'location', key: 'keep' },
    setup: [['A keep.']],
    beats,
  })

describe('fightParty', () => {
  it('offers only active PCs who have a sheet', () => {
    expect(fightParty().map(({ source }) => source.key)).toEqual(
      expect.arrayContaining(['auren', 'cassian_veyl', 'devan', 'swift_starblade']),
    )
    for (const key of ['fix', 'mr_peace', 'jim'])
      expect(fightParty().some(({ source }) => source.key === key)).toBe(false)
  })
})

describe('sceneFights', () => {
  const parsed = scene([
    beat('The gate', {
      fight: SceneBeatFight.parse({
        opponents: [
          { creature: guard, count: 2 },
          { creature: hound, count: 1 },
        ],
        tactics: [['They hold the gate.']],
      }),
    }),
    beat('The yard'),
    beat('The cells', {
      onlyIf: [['They go down.']],
      fight: SceneBeatFight.parse({ allies: [{ creature: captive, count: 3 }] }),
    }),
  ])

  it('lists the beats that bring a fight, in script order, by their titles', () => {
    expect(parsed.success).toBe(true)
    const fights = sceneFights(parsed.data!)
    expect(fights.map(({ key }) => key)).toEqual(['The gate', 'The cells'])
    expect(fights[1]).toMatchObject({ onlyIf: [['They go down.']] })
  })

  it('counts every creature that joins the roster, enemies first', () => {
    const [gate, cells] = sceneFights(parsed.data!)
    expect(gate?.creatures).toEqual([guard, guard, hound])
    expect(gate?.opponents).toEqual([
      { creature: guard, name: 'no-such-guard', count: 2 },
      { creature: hound, name: 'no-such-hound', count: 1 },
    ])
    expect(cells?.allies.map(({ count }) => count)).toEqual([3])
    expect(cells?.creatures).toHaveLength(3)
  })

  it("lists the enemies once each, and creatures only ever at the party's side as allies", () => {
    expect(sceneEnemies(parsed.data!)).toEqual([guard, hound])
    expect([...sceneAllies(parsed.data!)]).toEqual(['npc:no-such-captive'])
  })
})

describe('encounterDifficulty', () => {
  const snatcher = { ref: 'npc', key: 'cloaked_snatcher' } as const
  const roster = [
    { id: 'pc:devan', kind: 'pc', source: { ref: 'pc', key: 'devan' } },
    { id: 'npc:cloaked_snatcher:1', kind: 'creature', source: snatcher, copy: 1, letter: 'A' },
    { id: 'npc:cloaked_snatcher:2', kind: 'creature', source: snatcher, copy: 2, letter: 'B' },
    { id: 'npc:cloaked_snatcher:3', kind: 'creature', source: snatcher, copy: 3, letter: 'C' },
  ] as const

  it('weighs the enemies still standing against the PCs in the fight', () => {
    const { budget, standingXp } = encounterDifficulty(
      roster,
      (id) => id === 'npc:cloaked_snatcher:1',
    )
    expect(budget).toEqual({ low: 600, moderate: 1000, high: 1400 })
    expect(standingXp).toBe(200)
  })

  it("leaves out the scene's allies", () => {
    const allies = new Set(['npc:cloaked_snatcher'])
    expect(encounterDifficulty(roster, () => false, allies).standingXp).toBe(0)
  })
})

describe('a beat’s fight', () => {
  it('needs someone in it', () => {
    expect(SceneBeatFight.safeParse({ tactics: [['Nobody is here.']] }).success).toBe(false)
  })

  it('needs a title of its own within the scene', () => {
    const fight = SceneBeatFight.parse({ opponents: [{ creature: guard }] })
    expect(scene([beat('The gate', { fight }), beat('The gate', { fight })]).success).toBe(false)
    expect(scene([beat('The gate', { fight }), beat('The gate')]).success).toBe(true)
  })
})

describe('combatantPlans', () => {
  const sceneRef = refs.scenes.the_crew_that_never_left

  it('offers the remaining staged fights without the cruiser encounters', () => {
    const presets = presetScenes(sceneRef)
    expect(
      presets.find(({ ref }) => ref.key === sceneRef.key)?.presets.map(({ title }) => title),
    ).toEqual(['Through the deck', 'The captain’s cabin'])
    expect(
      presets.some(({ ref }) => ['taking_back_a_battle_cruiser', 'the_helm'].includes(ref.key)),
    ).toBe(false)
  })

  it('shows the plan of every fight a creature is in until one is brought in', () => {
    const plan = SceneBeatFight.parse({
      opponents: [{ creature: guard, plan: [['Watch the door.']] }],
    })
    const preparedScene = scene([
      beat('The gate', { fight: plan }),
      beat('The hall', { fight: plan }),
    ])
    if (!preparedScene.success) throw preparedScene.error
    const lookup = vi.spyOn(campaign, 'resolveScene').mockReturnValue(preparedScene.data)
    try {
      const encounter = { ...emptyEncounter(), scene: sceneRef }
      expect(combatantPlans(encounter, guard).map(({ fight }) => fight)).toEqual([
        'The gate',
        'The hall',
      ])
      const inTheHall = { ...encounter, joined: { [fightKey(sceneRef, 'The hall')]: 1 } }
      expect(combatantPlans(inTheHall, guard).map(({ fight }) => fight)).toEqual(['The hall'])
    } finally {
      lookup.mockRestore()
    }
  })

  it('has nothing without a scene', () => {
    expect(combatantPlans(emptyEncounter(), guard)).toEqual([])
  })
})
