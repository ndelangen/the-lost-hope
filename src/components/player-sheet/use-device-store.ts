import { useCallback, useMemo, useSyncExternalStore } from 'react'

import { readAnswers, type SuggestionAnswers } from '#/lib/character-suggestions'
import {
  DEFAULT_SETTINGS,
  readPins,
  readSettings,
  type PlaySettings,
} from '#/lib/player-sheet-settings'

/**
 * What the player sheet keeps on this device: who the player is and their own settings. The
 * character's sheet itself lives in the live store.
 */
export type DeviceStore = {
  pc: string | null
  /** The table's secret code this device was given: it opens Play, the DM pages and the live store. */
  code: string | null
  /** The DM pages have been opened on this device, so its header offers the way back to them. */
  dm: boolean
  /** The player said "Not now" to the offer to put the sheet on the home screen. */
  homeScreenDeclined: boolean
  /** What the player answered to the suggestions for each character, by the PC's key. */
  answers: SuggestionAnswers
  /** What the player pinned on the Combat panel: action ids by the PC's key. */
  pins: Readonly<Record<string, readonly string[]>>
  /** The player's own preferences. */
  settings: PlaySettings
}

export const STORAGE_KEY = 'lost-hope:player-sheet:v1'
/** Tells every reader in this window that the store changed; `storage` only reaches others. */
const CHANGE_EVENT = 'lost-hope:player-sheet'
/** What the first client frame sees, before the browser's storage is read. */
const NOT_LOADED = Symbol('not loaded')

const EMPTY: DeviceStore = {
  pc: null,
  code: null,
  dm: false,
  homeScreenDeclined: false,
  answers: {},
  pins: {},
  settings: DEFAULT_SETTINGS,
}

function readRaw(): string | null {
  try {
    return localStorage.getItem(STORAGE_KEY)
  } catch {
    return null
  }
}

function parse(raw: string | null): DeviceStore {
  try {
    const stored = JSON.parse(raw ?? 'null') as Partial<DeviceStore> | null
    if (!stored || typeof stored !== 'object') return EMPTY
    return {
      pc: typeof stored.pc === 'string' ? stored.pc : null,
      code: typeof stored.code === 'string' && stored.code ? stored.code : null,
      dm: stored.dm === true,
      homeScreenDeclined: stored.homeScreenDeclined === true,
      answers: readAnswers(stored.answers),
      pins: readPins(stored.pins),
      settings: readSettings(stored.settings),
    }
  } catch {
    return EMPTY
  }
}

/**
 * The character this page is about to show, read straight from storage, for loading ahead: the
 * one its address asks for (the DM's "Play as"), or else this device's last pick. Nobody on a
 * device that hasn't been given the code.
 */
export function openingPc(): string | null {
  const store = parse(readRaw())
  if (!store.code || typeof location === 'undefined') return null
  return new URLSearchParams(location.search).get('pc') || store.pc
}

/** The code this device has been given, read straight from storage, for loading ahead. */
export const openingCode = () => parse(readRaw()).code

function subscribe(onChange: () => void) {
  addEventListener('storage', onChange)
  addEventListener(CHANGE_EVENT, onChange)
  return () => {
    removeEventListener('storage', onChange)
    removeEventListener(CHANGE_EVENT, onChange)
  }
}

/** This device's pick and settings, undefined until the browser's storage is read after mount. */
export function useDeviceStore() {
  const raw = useSyncExternalStore<string | null | typeof NOT_LOADED>(
    subscribe,
    readRaw,
    () => NOT_LOADED,
  )
  const store = useMemo(() => (raw === NOT_LOADED ? undefined : parse(raw)), [raw])
  const update = useCallback((change: (current: DeviceStore) => DeviceStore) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(change(parse(readRaw()))))
    } catch {
      // Private windows or blocked storage: nothing is kept.
    }
    dispatchEvent(new Event(CHANGE_EVENT))
  }, [])
  return [store, update] as const
}
