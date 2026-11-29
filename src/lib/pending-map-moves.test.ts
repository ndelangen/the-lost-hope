import { describe, expect, it } from 'vitest'

import { agentPrompt, appliedMoves, moveOnMap, type PendingMove } from './pending-map-moves'

const move = (overrides: Partial<PendingMove> = {}): PendingMove => ({
  key: 'shadowpeak',
  slug: 'shadowpeak',
  name: 'Shadowpeak',
  mapKey: 'drakemoor',
  mapName: 'Drakemoor',
  mapSize: [1536, 1024],
  at: [974, 263],
  from: [926, 344],
  ...overrides,
})

describe('pending map moves', () => {
  it('scales a move onto a map repainted at another size', () => {
    expect(moveOnMap(move(), { width: 1536, height: 1024 })).toEqual([974, 263])
    expect(moveOnMap(move(), { width: 3072, height: 2048 })).toEqual([1948, 526])
  })

  it('counts a move as applied only once the data holds it', () => {
    const asset = { width: 3072, height: 2048 }
    expect(appliedMoves([move()], () => ({ at: [1852, 688], asset }))).toEqual([])
    expect(appliedMoves([move()], () => ({ at: [1948, 526], asset }))).toHaveLength(1)
    expect(appliedMoves([move()], () => undefined)).toEqual([])
  })

  it('writes a prompt naming each place, its map and its new spot', () => {
    const prompt = agentPrompt([
      move(),
      move({ key: 'verdant_haven', slug: 'verdant-haven', name: 'Verdant Haven', at: [985, 131] }),
    ])
    expect(prompt).toContain('On the map of Drakemoor (refs.locations.drakemoor), 1536 by 1024')
    expect(prompt).toContain('- Shadowpeak (refs.locations.shadowpeak): at: [974, 263]')
    expect(prompt).toContain('- Verdant Haven (refs.locations.verdant_haven): at: [985, 131]')
    expect(prompt).toContain('Do not push.')
  })
})
