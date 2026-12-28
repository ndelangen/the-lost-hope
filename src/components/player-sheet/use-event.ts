import { useCallback, useLayoutEffect, useRef } from 'react'

/**
 * A handler that stays the same function for as long as the component lives, and always does what
 * the latest render says. The sheet's panels only render again when what they show changes, so
 * the handlers they are given must not be new on every render.
 *
 * Only for handlers that run on a tap or a timer, never while rendering.
 */
export function useEvent<Args extends unknown[], Result>(
  handler: (...args: Args) => Result,
): (...args: Args) => Result {
  const latest = useRef(handler)
  useLayoutEffect(() => {
    latest.current = handler
  })
  return useCallback((...args: Args) => latest.current(...args), [])
}
