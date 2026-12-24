import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { fetchPlayPack } from './play-pack'

/** One pack per test, since a page reads each file once. */
const serve = (build: string) =>
  vi.stubGlobal('fetch', () => Promise.resolve(new Response(JSON.stringify({ build }))))

describe('a pack from another release', () => {
  beforeEach(() => {
    const kept = new Map<string, string>()
    vi.stubGlobal('sessionStorage', {
      getItem: (key: string) => kept.get(key) ?? null,
      setItem: (key: string, value: string) => kept.set(key, value),
    })
  })
  afterEach(() => vi.unstubAllGlobals())

  it('is read when it is of this build', async () => {
    serve('test')
    const reload = vi.fn<() => void>()
    expect(await fetchPlayPack('same', reload)).toEqual({ build: 'test' })
    expect(reload).not.toHaveBeenCalled()
  })

  it('reloads the page once, then counts as failed', async () => {
    serve('newer')
    const reload = vi.fn<() => void>()
    void fetchPlayPack('other', reload)
    await vi.waitFor(() => expect(reload).toHaveBeenCalledOnce())
    await expect(fetchPlayPack('other', reload)).rejects.toThrow('another build')
    expect(reload).toHaveBeenCalledOnce()
  })
})
