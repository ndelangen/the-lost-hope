import { describe, expect, it } from 'vitest'

import { siteGroup, type SiteGroupKey, type SiteGroupResult } from '#/lib/search/site-search'

import { digestSearch } from './search-digest'

function result(key: SiteGroupKey, names: string[], total = names.length): SiteGroupResult {
  return {
    group: siteGroup(key),
    total,
    hits: names.map((name, at) => ({
      id: `${key}/${name}`,
      group: key,
      name,
      href: `/${key}/${name}`,
      score: 10 - at,
      matched: { name: [], detail: [] },
    })),
  }
}

describe('digestSearch', () => {
  it('leads with the best campaign hit, and the library only without one', () => {
    const library = [result('library:monsters', ['Beholder', 'Beholder Zombie'])]
    const digest = digestSearch([result('event', ['The beholder attacks', 'After'])], library)
    expect(digest.top?.id).toBe('event/The beholder attacks')
    expect(digest.sections.map(({ hits }) => hits.map(({ name }) => name))).toEqual([
      ['After'],
      ['Beholder', 'Beholder Zombie'],
    ])
    expect(digestSearch([], library).top?.id).toBe('library:monsters/Beholder')
  })

  it('keeps six kinds of three hits, two of them from the library', () => {
    const campaign = (['npc', 'event', 'location', 'item', 'quest', 'session'] as const).map(
      (key) => result(key, ['a', 'b', 'c', 'd', 'e'], 9),
    )
    const library = (['library:monsters', 'library:spells', 'library:rules'] as const).map((key) =>
      result(key, ['f', 'g', 'h', 'i']),
    )
    const digest = digestSearch(campaign, library)
    expect(digest.sections.map(({ group }) => group.key)).toEqual([
      'npc',
      'event',
      'location',
      'item',
      'library:monsters',
      'library:spells',
    ])
    expect(digest.sections.every(({ hits }) => hits.length === 3)).toBe(true)
    expect(digest.more.map(({ group }) => group.key)).toEqual(['quest', 'session', 'library:rules'])
    expect(digest.total).toBe(6 * 9 + 3 * 4)
  })

  it('lets the library fill places the campaign leaves', () => {
    const library = (['library:monsters', 'library:spells', 'library:rules'] as const).map((key) =>
      result(key, ['f', 'g']),
    )
    expect(digestSearch([result('npc', ['a', 'b'])], library).sections).toHaveLength(4)
  })
})
