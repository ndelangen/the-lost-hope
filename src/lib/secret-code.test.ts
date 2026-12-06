import { describe, expect, it } from 'vitest'

import { isSecretCode } from './secret-code'

describe('isSecretCode', () => {
  it('takes the code whatever its case and spacing', () => {
    expect(isSecretCode('fajanet')).toBe(true)
    expect(isSecretCode('  Fajanet ')).toBe(true)
  })

  it('refuses anything else', () => {
    expect(isSecretCode('')).toBe(false)
    expect(isSecretCode('fajanett')).toBe(false)
  })
})
