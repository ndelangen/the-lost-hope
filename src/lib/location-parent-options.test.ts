import { describe, expect, it } from 'vitest'

import { ancestorKeys, filterParentOptions, parentOptions } from '#/lib/location-parent-options'

const at = (key: string) => ({ ref: 'location' as const, key })
const registry = {
  world: { name: 'World', slug: 'world' },
  reve: { name: 'Reve', slug: 'reve', parent: at('world') },
  badesh: { name: 'Badesh', slug: 'badesh', parent: at('reve'), aliases: ['Cove Town'] },
  inn: { name: 'Bad Inn', slug: 'bad-inn', parent: at('badesh') },
  ethium: { name: 'Ethium', slug: 'ethium', parent: at('world') },
  feywild: { name: 'Feywild', slug: 'feywild' },
}

describe('ancestorKeys', () => {
  it('lists the holding places outermost first', () => {
    expect(ancestorKeys('inn', registry)).toEqual(['world', 'reve', 'badesh'])
    expect(ancestorKeys('world', registry)).toEqual([])
  })

  it('stops at a loop instead of running forever', () => {
    const looped = {
      a: { name: 'A', slug: 'a', parent: at('b') },
      b: { name: 'B', slug: 'b', parent: at('a') },
    }
    expect(ancestorKeys('a', looped)).toEqual(['b'])
  })
})

describe('parentOptions', () => {
  it('leaves out the location and every place inside it', () => {
    const keys = parentOptions('badesh', registry).map((option) => option.key)
    expect(keys).not.toContain('badesh')
    expect(keys).not.toContain('inn')
    expect(keys).toContain('reve')
  })

  it('gives each option its path and sorts places together by where they are', () => {
    const options = parentOptions('ethium', registry)
    expect(options.map((option) => option.key)).toEqual([
      'feywild',
      'world',
      'reve',
      'badesh',
      'inn',
    ])
    expect(options.find((option) => option.key === 'inn')?.path).toEqual([
      'World',
      'Reve',
      'Badesh',
    ])
  })
})

describe('filterParentOptions', () => {
  const options = parentOptions('ethium', registry)
  const keys = (query: string) => filterParentOptions(options, query).map((option) => option.key)

  it('puts names starting with the query first, then names containing it, then path matches', () => {
    expect(keys('bad')).toEqual(['badesh', 'inn'])
    expect(keys('inn')).toEqual(['inn'])
    expect(keys('reve')).toEqual(['reve', 'badesh', 'inn'])
  })

  it('matches every word across name, alias and path', () => {
    expect(keys('reve inn')).toEqual(['inn'])
    expect(keys('cove')).toEqual(['badesh'])
  })

  it('keeps everything for an empty query', () => {
    expect(keys('  ')).toHaveLength(options.length)
  })
})
