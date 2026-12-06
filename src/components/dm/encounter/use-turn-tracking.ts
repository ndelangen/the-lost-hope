import { useCallback, useSyncExternalStore } from 'react'

/**
 * Whether the DM steps through turns in the fight: the round, whose turn it is and the Next turn
 * button, on the DM's screen and the player screen. Off, the turn order is only an order. Kept in
 * this browser, so the player screen's window follows it.
 */
const STORAGE_KEY = 'lost-hope:dm-track-turns'
/** Tells every reader in this window that the setting changed; `storage` only reaches others. */
const CHANGE_EVENT = 'lost-hope:dm-track-turns'

function read(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEY) !== 'off'
  } catch {
    return true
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

/** On until the DM turns it off. */
export function useTurnTracking() {
  const tracking = useSyncExternalStore(subscribe, read, () => true)
  const setTracking = useCallback((on: boolean) => {
    try {
      localStorage.setItem(STORAGE_KEY, on ? 'on' : 'off')
    } catch {
      // Private windows or blocked storage: nothing is kept.
    }
    dispatchEvent(new Event(CHANGE_EVENT))
  }, [])
  return [tracking, setTracking] as const
}
