import { describe, expect, it } from 'vitest'

import suggestions from '#/data/suggestions/_index'

import { askedNow, openSuggestions, readAnswers } from './character-suggestions'
import { playPackKeys } from './play-pack-build'

const [first, ...rest] = suggestions[0]!.suggestions

describe('character suggestions', () => {
  it('are for characters with a sheet, one file each', () => {
    const pcs = suggestions.map(({ pc }) => pc.key)
    expect(new Set(pcs).size).toBe(pcs.length)
    expect(playPackKeys()).toEqual(expect.arrayContaining(pcs))
  })

  it('stay answered until their wording changes or we reply', () => {
    const answers = { [first!.key]: { text: 'Yes', asked: askedNow(first!) } }
    expect(openSuggestions([first!, ...rest], answers)).toEqual(rest)
    const replied = { ...first!, reply: [['Good question.']] }
    expect(openSuggestions([replied, ...rest], answers)).toEqual([replied, ...rest])
  })

  it('drop stored answers that aren’t answers', () => {
    const kept = { choice: 'Dueling', asked: 'x' }
    expect(readAnswers({ devan: { a: kept, b: 'no', c: { choice: 1 } }, auren: 3 })).toEqual({
      devan: { a: kept },
    })
    expect(readAnswers(undefined)).toEqual({})
  })
})
