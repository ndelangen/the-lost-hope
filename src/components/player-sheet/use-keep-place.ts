import { useCallback, useLayoutEffect, useRef } from 'react'

/** Air between the bars that stay and a row brought back under them. */
const AIR = 8

/** Where the bars that stay at the top of the screen end right now. */
function barsEnd() {
  let end = 0
  for (const bar of document.querySelectorAll('[data-sheet-bar]'))
    end = Math.max(end, bar.getBoundingClientRect().bottom)
  return end
}

/**
 * Keeps your place when a row opens or closes. Details open right under the row you tap, and
 * whatever was open elsewhere closes, which moves everything below it: so the row you tapped is
 * put back where your thumb found it. And when a row closes from deep inside it (you cast the
 * spell you had been reading) and its top had scrolled away under the bars, it comes back to
 * just below them, so you see what you did.
 *
 * `changed` is what opening and closing changes; `note` goes on the list's `onClickCapture`. The
 * page is moved before it is drawn again, so nothing is seen to jump. `forget` is for a tap that
 * sends the page somewhere itself.
 */
export function useKeepPlace(changed: unknown) {
  const tapped = useRef<{ row: Element; top: number }>(undefined)
  const forget = useCallback(() => {
    tapped.current = undefined
  }, [])
  const note = useCallback(
    (event: { target: EventTarget | null }) => {
      const row = event.target instanceof Element ? event.target.closest('[data-row]') : null
      tapped.current = row ? { row, top: row.getBoundingClientRect().top } : undefined
      // A tap that opens or closes nothing leaves no place to keep for a later one.
      requestAnimationFrame(forget)
    },
    [forget],
  )
  useLayoutEffect(() => {
    const was = tapped.current
    tapped.current = undefined
    if (!was?.row.isConnected) return
    const top = was.row.getBoundingClientRect().top
    const end = barsEnd() + AIR
    const by = top - Math.max(was.top, end)
    // Only when it was pushed away or sits under the bars: a row in plain view stays put.
    if (Math.abs(by) >= 1 && (top !== was.top || top < end)) window.scrollBy(0, by)
  }, [changed])
  return { note, forget }
}
