import { describe, expect, it } from 'vitest'

import {
  DEFAULT_DESIGN_OPTIONS,
  DESIGN_QUESTIONS,
  designOptionsQuery,
  endsOnYourTurn,
  groupByTurnCost,
  readDesignOptions,
  resolveDesignOptions,
  turnCost,
  whoEnds,
} from './play-prototype-options'

describe('design options', () => {
  it('offers two or three described variants per question, the current design first', () => {
    for (const question of DESIGN_QUESTIONS) {
      expect(question.variants.length).toBeGreaterThanOrEqual(2)
      expect(question.variants.length).toBeLessThanOrEqual(3)
      expect(new Set(question.variants.map((variant) => variant.key)).size).toBe(
        question.variants.length,
      )
      for (const variant of question.variants) expect(variant.description).not.toContain('\n')
    }
    expect(DEFAULT_DESIGN_OPTIONS).toEqual({
      hp: 'inline',
      spells: 'tab',
      skills: 'rest',
      effects: 'player',
    })
  })

  it('keeps only known questions with a known variant', () => {
    expect(readDesignOptions({ hp: 'sheet', spells: 'nope', page: 2, effects: ['dm'] })).toEqual({
      hp: 'sheet',
    })
    expect(readDesignOptions(null)).toEqual({})
    expect(readDesignOptions('hp=sheet')).toEqual({})
  })

  it('lets the link win over the device, and the device over the defaults', () => {
    expect(resolveDesignOptions({ hp: 'sheet', spells: 'fight' }, { hp: 'dock' })).toEqual({
      hp: 'dock',
      spells: 'fight',
      skills: 'rest',
      effects: 'player',
    })
  })

  it('writes a link that reads back as the same combination', () => {
    const options = { hp: 'sheet', spells: 'fight', skills: 'lookup', effects: 'timed' } as const
    const query = designOptionsQuery(options)
    expect(query).toBe('hp=sheet&spells=fight&skills=lookup&effects=timed')
    expect(readDesignOptions(Object.fromEntries(new URLSearchParams(query)))).toEqual(options)
  })
})

describe('who ends an effect', () => {
  const poisoned = { by: 'dm', duration: 'until the end of your next turn' } as const
  const blessed = { by: 'dm', duration: '1 minute, concentration of Auren' } as const
  const mine = { by: 'you', duration: 'until you remove it' } as const

  it('knows which effects run out on your own turn', () => {
    expect(endsOnYourTurn(poisoned)).toBe(true)
    expect(endsOnYourTurn({ duration: 'Until the start of your turn' })).toBe(true)
    expect(endsOnYourTurn(blessed)).toBe(false)
    expect(endsOnYourTurn({ duration: 'until the end of Hex’s next turn' })).toBe(false)
  })

  it('always leaves your own effects to you', () => {
    for (const variant of ['player', 'dm', 'timed'] as const)
      expect(whoEnds(mine, variant)).toBe('you')
  })

  it('gives the DM’s effects to you, to the DM, or splits them by their clock', () => {
    expect([whoEnds(poisoned, 'player'), whoEnds(blessed, 'player')]).toEqual(['you', 'you'])
    expect([whoEnds(poisoned, 'dm'), whoEnds(blessed, 'dm')]).toEqual(['dm', 'dm'])
    expect([whoEnds(poisoned, 'timed'), whoEnds(blessed, 'timed')]).toEqual(['you', 'dm'])
  })
})

describe('the Fight tab by turn', () => {
  it('reads what something costs from its timing', () => {
    expect(turnCost('Action')).toBe('action')
    expect(turnCost('Bonus Action')).toBe('bonus')
    expect(turnCost('Bonus action')).toBe('bonus')
    expect(turnCost('Reaction')).toBe('reaction')
    expect(turnCost('1 minute')).toBe('longer')
    expect(turnCost('happens by itself')).toBe('longer')
  })

  it('groups in turn order and leaves out empty groups', () => {
    const groups = groupByTurnCost([
      { name: 'Lay on Hands', when: 'Bonus action' },
      { name: 'Mace', when: 'Action' },
      { name: 'Bless', when: 'Action' },
    ])
    expect(groups.map((group) => [group.key, group.entries.map((entry) => entry.name)])).toEqual([
      ['action', ['Mace', 'Bless']],
      ['bonus', ['Lay on Hands']],
    ])
  })
})
