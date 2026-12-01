import { expect, test } from 'vitest'

import { libraryTextSearchLoaded, loadLibrarySearch, searchWords } from './published-library-data'

test('players load printed-text words without the DM-only text', async () => {
  await loadLibrarySearch(false)
  expect(libraryTextSearchLoaded(false)).toBe(true)
  expect(libraryTextSearchLoaded(true)).toBe(false)
  expect([...searchWords.values()].every(({ gm }) => gm === '')).toBe(true)
  // What an entry is filed under travels with its words: a creature's group and book.
  expect(searchWords.get('monsters/beholder')?.player).toContain('monster manual')

  await loadLibrarySearch(true)
  expect(libraryTextSearchLoaded(true)).toBe(true)
  expect([...searchWords.values()].some(({ gm }) => gm !== '')).toBe(true)
}, 60_000)
