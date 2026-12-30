// @vitest-environment jsdom

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { EARLY_PACK, firstPaintScript, type EarlyPack } from './player-sheet-first-paint'

const KEY = 'test:sheet'
const script = firstPaintScript(KEY, (pc) => `/play-pack/${pc}.json`)
// The script runs by itself in the page, so it is run here the same way: as text.
// oxlint-disable-next-line no-implied-eval, typescript/no-implied-eval -- the script is page text by design
const run = () => new Function(script)()
const early = () => (window as unknown as Record<string, EarlyPack | undefined>)[EARLY_PACK]
const stored = (value: unknown) => localStorage.setItem(KEY, JSON.stringify(value))
const marks = () => ({ ...document.documentElement.dataset })

function phoneReduces(reduces: boolean) {
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: reduces && query.includes('reduce'),
  }))
}

beforeEach(() => {
  phoneReduces(false)
  vi.stubGlobal(
    'fetch',
    vi.fn(() => Promise.resolve(new Response('{}'))),
  )
})

afterEach(() => {
  localStorage.clear()
  for (const key of Object.keys(document.documentElement.dataset))
    delete document.documentElement.dataset[key]
  delete (window as unknown as Record<string, unknown>)[EARLY_PACK]
  history.replaceState(null, '', '/')
  vi.unstubAllGlobals()
})

describe('the script that runs before the player sheet is drawn', () => {
  it('marks the page as the sheet for a returning player and asks for their pack', () => {
    stored({ pc: 'auren', code: 'amber-otter' })
    run()
    expect(marks()).toEqual({ sheet: '', motion: 'full' })
    expect(early()?.path).toBe('/play-pack/auren.json')
    expect(fetch).toHaveBeenCalledWith('/play-pack/auren.json')
  })

  it('follows the phone unless the player set Animations themselves', () => {
    phoneReduces(true)
    stored({ pc: 'devan', code: 'amber-otter' })
    run()
    expect(marks().motion).toBe('calm')
    stored({ pc: 'devan', code: 'amber-otter', settings: { animations: 'full' } })
    run()
    expect(marks().motion).toBe('full')
    stored({ pc: 'devan', code: 'amber-otter', settings: { animations: 'off' } })
    run()
    expect(marks().motion).toBe('off')
    stored({ pc: 'devan', code: 'amber-otter', settings: { animations: 'wild' } })
    run()
    expect(marks().motion).toBe('calm')
  })

  it('leaves a device without the code, without a pick or with broken storage alone', () => {
    for (const value of [
      null,
      { pc: 'auren' },
      { code: 'amber-otter' },
      { code: 'amber-otter', pc: 7 },
    ]) {
      stored(value)
      run()
      expect(marks()).toEqual({})
    }
    localStorage.setItem(KEY, '{not json')
    expect(run).not.toThrow()
    expect(marks()).toEqual({})
    expect(fetch).not.toHaveBeenCalled()
    expect(early()).toBeUndefined()
  })

  it('marks the page but asks for no pack when the address names another character', () => {
    history.replaceState(null, '', '/play?pc=cassian_veyl')
    stored({ pc: 'auren', code: 'amber-otter' })
    run()
    expect(marks()).toEqual({ sheet: '', motion: 'full' })
    expect(fetch).not.toHaveBeenCalled()
    expect(early()).toBeUndefined()
  })

  it('treats an address that names this device’s own character as coming back', () => {
    history.replaceState(null, '', '/play?pc=auren')
    stored({ pc: 'auren', code: 'amber-otter' })
    run()
    expect(marks().sheet).toBe('')
    expect(early()?.path).toBe('/play-pack/auren.json')
  })
})
