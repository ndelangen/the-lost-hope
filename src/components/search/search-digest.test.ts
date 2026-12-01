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
  it('leads with a name that starts with the words, campaign first', () => {
    const library = [result('library:monsters', ['Beholder', 'Beholder Zombie'])]
    // An event that only mentions a beholder gives way to the creature itself.
    const mention = digestSearch(
      [result('event', ['The beholder attacks', 'After'])],
      library,
      'beholder',
    )
    expect(mention.top?.id).toBe('library:monsters/Beholder')
    expect(mention.sections.map(({ hits }) => hits.map(({ name }) => name))).toEqual([
      ['The beholder attacks', 'After'],
      ['Beholder Zombie'],
    ])
    // A campaign record named for the words wins, even over an exact library name.
    const named = digestSearch([result('beast', ['Beholder Children'])], library, 'beholder')
    expect(named.top?.id).toBe('beast/Beholder Children')
    expect(digestSearch([], library, 'beholder').top?.id).toBe('library:monsters/Beholder')
    expect(digestSearch([result('event', ['After'])], [], 'x').top?.id).toBe('event/After')
  })

  it('keeps six kinds of three hits, two of them from the library', () => {
    const campaign = (['npc', 'event', 'location', 'item', 'quest', 'session'] as const).map(
      (key) => result(key, ['a', 'b', 'c', 'd', 'e'], 9),
    )
    const library = (['library:monsters', 'library:spells', 'library:rules'] as const).map((key) =>
      result(key, ['f', 'g', 'h', 'i']),
    )
    const digest = digestSearch(campaign, library, 'a')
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
    expect(digestSearch([result('npc', ['a', 'b'])], library, 'a').sections).toHaveLength(4)
  })
})
