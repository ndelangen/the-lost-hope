import { expect, it } from 'vitest'

import { queryRanges } from './query-ranges'

it('marks whole words and what the last typed word begins', () => {
  const text = 'Élan casts Fire Bolt, then Fireball'
  const marked = (query: string) =>
    queryRanges(text, query).map(([from, to]) => text.slice(from, to))
  expect(marked('fire')).toEqual(['Fire', 'Fireball'])
  expect(marked('fire elan')).toEqual(['Élan', 'Fire'])
  expect(marked('f')).toEqual([])
  expect(marked('  ')).toEqual([])
})
