import { describe, expect, it, vi } from 'vitest'

import * as holds from './holds'
import { freshSheet } from './model'
import * as sheets from './sheets'
import { personWithCode } from './tableCode'

const codes = { Niek: 'amber-otter-lantern', Ryan: 'copper-heron-attic' }

describe('personWithCode', () => {
  it('knows whose code it is, whatever its case, spaces and dashes', () => {
    expect(personWithCode(' Amber otter  Lantern ', codes)).toBe('Niek')
    expect(personWithCode('copper-heron-attic', codes)).toBe('Ryan')
  })

  it('knows nobody by anything else, or by an empty code', () => {
    expect(personWithCode('amber-otter', codes)).toBeUndefined()
    expect(personWithCode('--', { ...codes, Nobody: '' })).toBeUndefined()
  })
})

describe('the live store', () => {
  // Named by module: both have an `all`, a `get` and a `change`.
  const functions = Object.entries({ sheets, holds }).flatMap(([module, exported]) =>
    Object.entries(exported).map(([name, fn]) => [`${module}:${name}`, fn]),
  ) as unknown as [
    string,
    { exportArgs: () => string; _handler: (ctx: unknown, args: unknown) => unknown },
  ][]

  it.each(functions)('%s asks for the table code before it does anything', async (_name, fn) => {
    vi.stubEnv('TABLE_CODES', JSON.stringify(codes))
    expect(JSON.parse(fn.exportArgs()).value).toHaveProperty('code')
    const untouched = new Proxy(
      {},
      {
        get: () => {
          throw new Error('The store was read without the code')
        },
      },
    )
    // oxlint-disable-next-line no-underscore-dangle -- Convex keeps the plain function there
    await expect((async () => fn._handler(untouched, { code: 'nope' }))()).rejects.toMatchObject({
      data: 'wrong-table-code',
    })
  })
})

describe('the bag log', () => {
  it('keeps whose code made the change', async () => {
    vi.stubEnv('TABLE_CODES', JSON.stringify(codes))
    const logged: unknown[] = []
    const sheet = { _id: 'sheet', pc: 'devan', ...freshSheet(10) }
    const db = {
      query: () => ({ withIndex: () => ({ unique: async () => sheet }) }),
      patch: async () => undefined,
      insert: async (_table: string, entry: unknown) => logged.push(entry),
    }
    const { _handler: adjustCoins } = sheets.adjustCoins as unknown as {
      _handler: (ctx: unknown, args: unknown) => Promise<unknown>
    }
    await adjustCoins({ db }, { pc: 'devan', coin: 'gp', by: 5, code: 'copper heron attic' })
    expect(logged).toMatchObject([{ pc: 'devan', person: 'Ryan', coins: { gp: 5 } }])
  })
})
