import { describe, expect, it, vi } from 'vitest'

import * as holds from './holds'
import * as sheets from './sheets'
import { isTableCode } from './tableCode'

describe('isTableCode', () => {
  it('takes the code whatever its case, spaces and dashes', () => {
    expect(isTableCode(' Amber otter  Lantern ', 'amber-otter-lantern')).toBe(true)
  })

  it('refuses anything else, and everything when there is no code', () => {
    expect(isTableCode('amber-otter', 'amber-otter-lantern')).toBe(false)
    expect(isTableCode('', '')).toBe(false)
    expect(isTableCode('--', ' ')).toBe(false)
  })
})

describe('the live store', () => {
  const functions = Object.entries({ ...sheets, ...holds }) as unknown as [
    string,
    { exportArgs: () => string; _handler: (ctx: unknown, args: unknown) => unknown },
  ][]

  it.each(functions)('%s asks for the table code before it does anything', async (_name, fn) => {
    vi.stubEnv('TABLE_CODE', 'amber-otter-lantern')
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
