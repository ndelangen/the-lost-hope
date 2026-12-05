import { describe, expect, it } from 'vitest'

import {
  DEFAULT_DESIGN_OPTIONS,
  DESIGN_QUESTIONS,
  designOptionsQuery,
  endsOnYourTurn,
  readDesignOptions,
  resolveDesignOptions,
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
      effects: 'player',
      tabs: 'four',
      colour: 'edge',
    })
  })

  it('keeps only known questions with a known variant', () => {
    expect(
      readDesignOptions({ hp: 'sheet', tabs: 'nope', spells: 'fight', page: 2, effects: ['dm'] }),
    ).toEqual({
      hp: 'sheet',
    })
    expect(readDesignOptions(null)).toEqual({})
    expect(readDesignOptions('hp=sheet')).toEqual({})
  })

  it('lets the link win over the device, and the device over the defaults', () => {
    expect(resolveDesignOptions({ hp: 'sheet', tabs: 'three' }, { hp: 'dock' })).toEqual({
      hp: 'dock',
      effects: 'player',
      tabs: 'three',
      colour: 'edge',
    })
  })

  it('writes a link that reads back as the same combination', () => {
    const options = { hp: 'sheet', effects: 'timed', tabs: 'three', colour: 'tint' } as const
    const query = designOptionsQuery(options)
    expect(query).toBe('hp=sheet&effects=timed&tabs=three&colour=tint')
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
