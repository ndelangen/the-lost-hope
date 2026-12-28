import { describe, expect, it } from 'vitest'

import { same } from './same'

describe('same', () => {
  it('compares primitives as they are', () => {
    expect(same(3, 3)).toBe(true)
    expect(same('a', 'a')).toBe(true)
    expect(same(undefined, undefined)).toBe(true)
    expect(same(Number.NaN, Number.NaN)).toBe(true)
    expect(same(3, '3')).toBe(false)
    expect(same(null, undefined)).toBe(false)
    expect(same(0, false)).toBe(false)
  })

  it('compares objects and arrays all the way down', () => {
    const sheet = { hp: 12, spent: { '1': 2 }, effects: [{ id: 'a', about: { key: 'bless' } }] }
    expect(same(sheet, structuredClone(sheet))).toBe(true)
    expect(same(sheet, { ...sheet, hp: 11 })).toBe(false)
    expect(same(sheet, { ...sheet, spent: { '1': 3 } })).toBe(false)
    expect(same(sheet, { ...sheet, effects: [] })).toBe(false)
    expect(same(sheet, { ...sheet, effects: [{ id: 'a', about: { key: 'bane' } }] })).toBe(false)
  })

  it('tells a missing key from an undefined one, and an array from an object', () => {
    expect(same({ a: undefined }, { b: undefined })).toBe(false)
    expect(same({ a: 1 }, { a: 1, b: 2 })).toBe(false)
    expect(same([], {})).toBe(false)
    expect(same([1, 2], [1, 2, 3])).toBe(false)
    expect(same({ a: 1 }, null)).toBe(false)
  })
})
