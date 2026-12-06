import { describe, expect, it } from 'vitest'

import { AgentRequest, agentRequestFileName, buildAgentRequest } from './agent-request'
import type { Encounter } from './encounter'

const encounter: Encounter = {
  scene: { ref: 'scene', key: 'the-hand-comes-for-jim' },
  roster: [
    { id: 'pc:devan', kind: 'pc', source: { ref: 'pc', key: 'devan' } },
    {
      id: 'npc:silas-wren:1',
      kind: 'creature',
      source: { ref: 'npc', key: 'silas-wren' },
      copy: 1,
      letter: 'A',
    },
    { id: 'placeholder:1', kind: 'placeholder', label: 'Guest player' },
  ],
  active: 'npc:silas-wren:1',
  round: 3,
  values: {
    'npc:silas-wren:1': { ac: 17, hp: 20, uses: { legendary: 0 }, conditions: [] },
    'pc:devan': {},
  },
  joined: {},
}

const facts = [
  { id: 'pc:devan', name: 'Devan' },
  { id: 'npc:silas-wren:1', name: 'Silas Wren', letter: 'A', start: { maxHp: 45, ac: 15 } },
  { id: 'placeholder:1', name: 'Guest player' },
]

const base = {
  encounter,
  facts,
  note: '  Make his AC 17 for good.  ',
  page: '/dm/now',
  sceneName: 'The Hand comes for Jim',
  sentAt: '2026-12-06T22:30:00.123Z',
}

describe('buildAgentRequest', () => {
  it('sends the whole fight with each combatant’s record, start and changed values', () => {
    const request = buildAgentRequest({ ...base, scope: { about: 'fight' } })
    expect(AgentRequest.parse(request)).toEqual(request)
    expect(request.note).toBe('Make his AC 17 for good.')
    expect(request.scene).toEqual({
      ref: 'scene',
      key: 'the-hand-comes-for-jim',
      name: 'The Hand comes for Jim',
    })
    expect(request.round).toBe(3)
    expect(request.active).toBe('npc:silas-wren:1')
    expect(request.combatants.map(({ id }) => id)).toEqual([
      'pc:devan',
      'npc:silas-wren:1',
      'placeholder:1',
    ])
    const silas = request.combatants[1]
    expect(silas).toEqual({
      id: 'npc:silas-wren:1',
      name: 'Silas Wren',
      letter: 'A',
      record: { ref: 'npc', key: 'silas-wren' },
      start: { maxHp: 45, ac: 15 },
      // The spent legendary pool and the override are kept; the empty condition list is not.
      values: { ac: 17, hp: 20, uses: { legendary: 0 } },
    })
    expect(request.combatants[0]?.values).toBeUndefined()
    expect(request.combatants[2]?.record).toBeUndefined()
  })

  it('sends only the combatant the DM had open', () => {
    const request = buildAgentRequest({
      ...base,
      scope: { about: 'combatant', id: 'npc:silas-wren:1' },
    })
    expect(request.about).toBe('combatant')
    expect(request.combatants.map(({ name }) => name)).toEqual(['Silas Wren'])
  })

  it('names the file by its time', () => {
    expect(agentRequestFileName('2026-12-06T22:30:00.123Z')).toBe('2026-12-06T22-30-00.123Z.json')
  })
})
