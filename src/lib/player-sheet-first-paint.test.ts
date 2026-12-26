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
  it('marks the page with a returning player’s look and asks for their pack', () => {
    stored({ pc: 'auren', unlocked: true, look: { class: 'artificer', inlay: 'wizard' } })
    run()
    expect(marks()).toEqual({
      sheet: 'forged',
      sheetClass: 'artificer',
      sheetInlay: 'wizard',
      motion: 'full',
    })
    expect(early()?.path).toBe('/play-pack/auren.json')
    expect(fetch).toHaveBeenCalledWith('/play-pack/auren.json')
  })

  it('follows the phone unless the player set Animations themselves', () => {
    phoneReduces(true)
    stored({ pc: 'devan', unlocked: true })
    run()
    expect(marks().motion).toBe('calm')
    stored({ pc: 'devan', unlocked: true, settings: { animations: 'full' } })
    run()
    expect(marks().motion).toBe('full')
    stored({ pc: 'devan', unlocked: true, settings: { animations: 'off' } })
    run()
    expect(marks().motion).toBe('off')
    stored({ pc: 'devan', unlocked: true, settings: { animations: 'wild' } })
    run()
    expect(marks().motion).toBe('calm')
  })

  it('shows a look it doesn’t know as the plain sheet', () => {
    stored({ pc: 'devan', unlocked: true, look: { class: 'toString', inlay: 'wizard' } })
    run()
    expect(marks()).toEqual({ sheet: 'plain', motion: 'full' })
    stored({ pc: 'devan', unlocked: true, look: { class: 'paladin', inlay: 'pirate' } })
    run()
    expect(marks()).toEqual({ sheet: 'sworn', sheetClass: 'paladin', motion: 'full' })
  })

  it('leaves a device without the code, without a pick or with broken storage alone', () => {
    for (const value of [null, { pc: 'auren' }, { unlocked: true }, { unlocked: true, pc: 7 }]) {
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

  it('shows the plain sheet and asks for no pack when the address names another character', () => {
    history.replaceState(null, '', '/play?pc=cassian_veyl')
    stored({ pc: 'auren', unlocked: true, look: { class: 'artificer' } })
    run()
    expect(marks()).toEqual({ sheet: 'plain', motion: 'full' })
    expect(fetch).not.toHaveBeenCalled()
    expect(early()).toBeUndefined()
  })

  it('treats an address that names this device’s own character as coming back', () => {
    history.replaceState(null, '', '/play?pc=auren')
    stored({ pc: 'auren', unlocked: true, look: { class: 'artificer' } })
    run()
    expect(marks().sheetClass).toBe('artificer')
    expect(early()?.path).toBe('/play-pack/auren.json')
  })
})
