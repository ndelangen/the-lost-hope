import { describe, expect, it } from 'vitest'

import type { DmPcView } from './dm-party'
import { pcKeyOf, sheetInFight, splitTargets } from './encounter-live-pcs'

const view: DmPcView = {
  pc: 'cassian',
  name: 'Cassian',
  hp: 12,
  maxHp: 40,
  temp: 0,
  ac: 18,
  hpPercent: 30,
  hpLevel: 'hurt',
  deathSaves: { successes: 0, failures: 0 },
  effects: [{ id: 'e1', name: 'Prone', detail: 'from you', hidden: false }],
  slots: [{ name: '1st slots', level: 1, left: 3, max: 4 }],
  spent: [],
  exhaustion: 0,
  canTire: true,
  inspiration: false,
  dmTokens: 0,
  curseTokens: 0,
}

describe('sheetInFight', () => {
  it("takes a PC's hit points from the sheet, and the AC the DM set for the fight over the sheet's", () => {
    expect(sheetInFight({ ...view, temp: 5 }, 16).live).toEqual({
      hp: 12,
      maxHp: 40,
      temp: 5,
      ac: 16,
    })
  })

  it('shows death saves, stable and dead as the sheet has them', () => {
    const dying = sheetInFight(
      { ...view, hp: 0, down: 'dying', deathSaves: { successes: 1, failures: 2 } },
      16,
    )
    expect(dying.dying).toEqual({ successes: 1, failures: 2 })
    expect(sheetInFight({ ...view, hp: 0, down: 'stable' }, 16).stable).toBe(true)
    expect(sheetInFight({ ...view, hp: 0, down: 'dead' }, 16).dead).toBe(true)
    expect(sheetInFight(view, 16)).not.toHaveProperty('dying')
  })

  it('carries concentration and every effect on the sheet', () => {
    const shown = sheetInFight({ ...view, concentration: 'Bless' }, undefined)
    expect(shown.concentration).toEqual({ on: 'Bless' })
    expect(shown.effects).toEqual(view.effects)
    expect(shown.slots).toEqual(view.slots)
    expect(shown.live.ac).toBe(18)
  })
})

describe('splitTargets', () => {
  const hasSheet = (pc: string) => pc === 'cassian'

  it("sends a condition to a PC's sheet and keeps enemies and sheetless PCs in the fight", () => {
    expect(splitTargets(['pc:cassian', 'pc:jim', 'npc:goblin#1'], hasSheet, ['prone'])).toEqual({
      sheets: ['cassian'],
      fight: ['pc:jim', 'npc:goblin#1'],
    })
  })

  it('keeps an effect without conditions in the fight for everyone', () => {
    expect(splitTargets(['pc:cassian'], hasSheet, [])).toEqual({
      sheets: [],
      fight: ['pc:cassian'],
    })
  })

  it('reads the PC key from a roster id', () => {
    expect(pcKeyOf('pc:swift')).toBe('swift')
    expect(pcKeyOf('npc:hex')).toBeUndefined()
  })
})
