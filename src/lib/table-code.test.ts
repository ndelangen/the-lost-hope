import { afterEach, describe, expect, it, vi } from 'vitest'

import { checkTableCode, codeInHash } from './table-code'

afterEach(() => vi.unstubAllGlobals())

const answering = (answer: unknown) =>
  vi.stubGlobal('fetch', async () => new Response(JSON.stringify(answer)))

describe('checkTableCode', () => {
  it('says what the store says', async () => {
    answering({ status: 'success', value: true })
    expect(await checkTableCode('amber-otter')).toBe(true)
    answering({ status: 'success', value: false })
    expect(await checkTableCode('nope')).toBe(false)
  })

  it('fails when the store does not answer the question, so nobody is told their code is wrong', async () => {
    answering({ status: 'error', errorMessage: 'Server Error' })
    await expect(checkTableCode('amber-otter')).rejects.toThrow('did not answer')
  })
})

describe('codeInHash', () => {
  it('reads the code a link brings', () => {
    expect(codeInHash('#code=amber-otter')).toBe('amber-otter')
    expect(codeInHash('#code=amber%20otter')).toBe('amber otter')
  })

  it('leaves every other address alone', () => {
    for (const hash of ['', '#suggestions', '#code=', '#code=%'])
      expect(codeInHash(hash)).toBeUndefined()
  })
})
