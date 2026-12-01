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
  it('puts a record named exactly as typed on top, even from the library', () => {
    const digest = digestSearch(
      'Beholder',
      [result('event', ['The beholder attacks', 'After'])],
      [result('library:monsters', ['Beholder', 'Beholder Zombie'])],
    )
    expect(digest.top?.id).toBe('library:monsters/Beholder')
    expect(digest.sections.map(({ hits }) => hits.map(({ name }) => name))).toEqual([
      ['The beholder attacks', 'After'],
      ['Beholder Zombie'],
    ])
  })

  it('keeps a campaign record that starts as typed above the library', () => {
    const library = [result('library:monsters', ['Dragon'])]
    expect(
      digestSearch('dragon', [result('npc', ['Dragon of the Mountain'])], library).top?.id,
    ).toBe('npc/Dragon of the Mountain')
    expect(digestSearch('dragon', [result('npc', ['Misha'])], library).top?.id).toBe(
      'library:monsters/Dragon',
    )
    expect(digestSearch('drag', [result('npc', ['Misha'])], library).top?.id).toBe('npc/Misha')
    expect(
      digestSearch(
        'light',
        [result('item', ["Light's Unidentified Drops"]), result('npc', ['Light 13th Marshal'])],
        [],
      ).top?.id,
    ).toBe('npc/Light 13th Marshal')
    expect(digestSearch('drag', [], library).top?.id).toBe('library:monsters/Dragon')
  })

  it('keeps six kinds of three hits, two of them from the library', () => {
    const campaign = (['npc', 'event', 'location', 'item', 'quest', 'session'] as const).map(
      (key) => result(key, ['a', 'b', 'c', 'd', 'e'], 9),
    )
    const library = (['library:monsters', 'library:spells', 'library:rules'] as const).map((key) =>
      result(key, ['f', 'g', 'h', 'i']),
    )
    const digest = digestSearch('zzz', campaign, library)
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
    expect(digestSearch('zzz', [result('npc', ['a', 'b'])], library).sections).toHaveLength(4)
  })
})
