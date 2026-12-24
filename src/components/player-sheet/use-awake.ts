import { useEffect } from 'react'

/** Whether this browser can keep the screen on. */
export const canStayAwake = () => typeof navigator !== 'undefined' && 'wakeLock' in navigator

/**
 * Keep the phone's screen on while `on`. The browser lets go whenever the page is hidden, so it
 * is asked again each time the page comes back. It may refuse, such as on a low battery: then the
 * screen goes off as usual.
 */
export function useAwake(on: boolean) {
  useEffect(() => {
    if (!on || !canStayAwake()) return
    let current = true
    let lock: WakeLockSentinel | undefined
    const hold = async () => {
      if (document.visibilityState !== 'visible' || (lock && !lock.released)) return
      try {
        const got = await navigator.wakeLock.request('screen')
        if (current) lock = got
        else void got.release()
      } catch {
        // Refused: nothing to do.
      }
    }
    void hold()
    document.addEventListener('visibilitychange', hold)
    return () => {
      current = false
      document.removeEventListener('visibilitychange', hold)
      void lock?.release()
    }
  }, [on])
}
