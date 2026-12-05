import { useCallback, useMemo, useSyncExternalStore } from 'react'

import type { PlayState } from '#/lib/play-prototype'
import { readDesignOptions, type DesignOptions } from '#/lib/play-prototype-options'

/**
 * What the player sheet prototype keeps on this device: who the player is, each character's
 * sheet, the player's own settings, and the design options the reviewer picked. Nothing is
 * synced; a real store comes later.
 */
export type PlayStore = {
  pc: string | null
  sheets: Record<string, PlayState>
  options: Partial<DesignOptions>
  /** The player's setting: whether the sheet explains itself. */
  help: boolean
  /** Prototype-only: the reviewer pretends the phone is offline. */
  offline: boolean
  /** Changes made while offline, waiting to be saved. */
  unsaved: number
}

/** Bumped when the stored sheet changes shape: an older sheet is dropped, not migrated. */
const STORAGE_KEY = 'lost-hope:play-prototype:v2'
/** Tells every reader in this window that the sheet changed; `storage` only reaches others. */
const CHANGE_EVENT = 'lost-hope:play-prototype'
/** What the server and the first client frame see, before the browser's storage is read. */
const NOT_LOADED = Symbol('not loaded')

const EMPTY: PlayStore = {
  pc: null,
  sheets: {},
  options: {},
  help: true,
  offline: false,
  unsaved: 0,
}

function readRaw(): string | null {
  try {
    return localStorage.getItem(STORAGE_KEY)
  } catch {
    return null
  }
}

function parse(raw: string | null): PlayStore {
  try {
    const stored = JSON.parse(raw ?? 'null') as Partial<PlayStore> | null
    if (!stored || typeof stored !== 'object') return EMPTY
    return {
      pc: typeof stored.pc === 'string' ? stored.pc : null,
      sheets: stored.sheets && typeof stored.sheets === 'object' ? stored.sheets : {},
      options: readDesignOptions(stored.options),
      help: stored.help !== false,
      offline: stored.offline === true,
      unsaved: typeof stored.unsaved === 'number' ? stored.unsaved : 0,
    }
  } catch {
    return EMPTY
  }
}

function subscribe(onChange: () => void) {
  addEventListener('storage', onChange)
  addEventListener(CHANGE_EVENT, onChange)
  return () => {
    removeEventListener('storage', onChange)
    removeEventListener(CHANGE_EVENT, onChange)
  }
}

/** The stored prototype state, undefined until the browser's storage is read after mount. */
export function usePlayStore() {
  const raw = useSyncExternalStore<string | null | typeof NOT_LOADED>(
    subscribe,
    readRaw,
    () => NOT_LOADED,
  )
  const store = useMemo(() => (raw === NOT_LOADED ? undefined : parse(raw)), [raw])
  const update = useCallback((change: (current: PlayStore) => PlayStore) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(change(parse(readRaw()))))
    } catch {
      // Private windows or blocked storage: nothing is kept.
    }
    dispatchEvent(new Event(CHANGE_EVENT))
  }, [])
  return [store, update] as const
}
