import { describe, expect, it } from 'vitest'

import { freshState, longRest, shortRest, type PlayState } from './player-sheet'
import { sheetFor } from './player-sheet-build'
import { restLines } from './player-sheet-rest'
import { testPaladinSheet } from './player-sheet-test-sheet'

const sheet = testPaladinSheet()

describe('what a rest changed', () => {
  it('lists everything a long rest moved, and nothing else', () => {
    const worn: PlayState = {
      ...freshState(sheet),
      hp: 12,
      spentSlots: { 1: 3 },
      spentHitDice: { 10: 2 },
      exhaustion: 2,
      concentration: { spell: 'bless', level: 1 },
    }
    expect(restLines(worn, longRest(worn, sheet).state, sheet)).toEqual([
      { name: 'Hit points', from: '12', to: '44' },
      { name: 'Level 1 slots', from: '1', to: '4' },
      { name: 'Hit dice (d10)', from: '3', to: '5' },
      { name: 'Exhaustion', from: '2', to: '1' },
      { name: 'Concentration', from: 'Bless', to: 'none' },
    ])
  })

  it('shows a warlock’s Pact Magic after a short rest, and nothing for the rested', () => {
    const cassian = sheetFor('cassian_veyl')!
    const spent = { ...freshState(cassian), spentPact: 2 }
    expect(restLines(spent, shortRest(spent, cassian).state, cassian)).toEqual([
      { name: 'Pact Magic slots', from: '0', to: '2' },
    ])
    const rested = freshState(sheet)
    expect(restLines(rested, shortRest(rested, sheet).state, sheet)).toEqual([])
  })
})
