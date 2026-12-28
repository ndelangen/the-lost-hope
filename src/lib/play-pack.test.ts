import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { fetchPlayFile, fetchPlayPack } from './play-pack'
import { EARLY_PACK } from './player-sheet-first-paint'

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

describe('a file the page’s head already asked for', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('is read from that answer, once, and fetched anew after that', async () => {
    const page: Record<string, unknown> = {
      [EARLY_PACK]: {
        path: '/play-pack/early.json',
        response: Promise.resolve(new Response(JSON.stringify({ from: 'head' }))),
      },
    }
    vi.stubGlobal('window', page)
    const fetched = vi.fn<(path: string) => Promise<Response>>(() =>
      Promise.resolve(new Response(JSON.stringify({ from: 'code' }))),
    )
    vi.stubGlobal('fetch', fetched)

    // Another file leaves the early answer where it is.
    expect(await fetchPlayFile('/play-pack/other.json')).toEqual({ from: 'code' })
    expect(page[EARLY_PACK]).toBeDefined()
    expect(await fetchPlayFile('/play-pack/early.json')).toEqual({ from: 'head' })
    expect(page[EARLY_PACK]).toBeUndefined()
    expect(fetched).toHaveBeenCalledExactlyOnceWith('/play-pack/other.json')
  })

  it('is fetched by the code when the head’s read failed', async () => {
    vi.stubGlobal('window', {
      [EARLY_PACK]: {
        path: '/play-pack/lost.json',
        response: Promise.reject(new Error('offline')),
      },
    })
    vi.stubGlobal('fetch', () => Promise.resolve(new Response(JSON.stringify({ from: 'code' }))))
    await expect(fetchPlayFile('/play-pack/lost.json')).rejects.toThrow('offline')
    // The failed read is forgotten, so asking again reads the file itself.
    await vi.waitFor(async () =>
      expect(await fetchPlayFile('/play-pack/lost.json')).toEqual({ from: 'code' }),
    )
  })
})
