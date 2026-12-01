import { describe, expect, it } from 'vitest'

import { highlightRanges, rankList, rankListMatches } from './engine'

const pick = (text: string, ranges: readonly (readonly [number, number])[]) =>
  ranges.map(([start, end]) => text.slice(start, end))

describe('search engine', () => {
  it('highlights the words a search matched, accents and apostrophes included', () => {
    const text = 'Jim’s Élan and the Dragon'
    expect(pick(text, highlightRanges(text, ['jim', 'elan', 'dragon']))).toEqual([
      'Jim',
      'Élan',
      'Dragon',
    ])
    expect(highlightRanges(text, [])).toEqual([])
  })

  it('ranks a short list best first, forgiving a typo only when needed', () => {
    const names = ['Dagger of the Zodiac Signs', 'Ring of Hunger', 'Dagger of Passive Aggression']
    expect(rankList(names, 'dager', (name) => name)).toHaveLength(2)
    expect(rankList(names, 'ring', (name) => name)).toEqual(['Ring of Hunger'])
    const [first] = rankListMatches(names, 'zodiac dager', (name) => name)
    expect(first?.item).toBe('Dagger of the Zodiac Signs')
    expect(pick(first!.item, first!.name)).toEqual(['Dagger', 'Zodiac'])
  })
  it('keeps a list while the last word is one letter in', () => {
    const names = ['Fire Bolt', 'Fireball', 'Fire Shield']
    expect(rankList(names, 'fire b', (name) => name)).toEqual(['Fire Bolt'])
  })
})
