import { useLayoutEffect, useRef } from 'react'

import { DURATION, EASE } from '#/lib/player-sheet-motion'

/**
 * The fight screen's motion: a short flash where a number changed. It only decorates what already
 * changed, so it never holds up a click, and it keeps to colour where the device asks for less
 * motion.
 */

/** The colour of what happened: the red and green of the damage and healing buttons. */
const TONE = { hurt: 'rgb(239 68 68 / 0.45)', heal: 'rgb(16 185 129 / 0.45)' } as const

/** A wash of colour over an element that fades at once. */
export function flash(element: Element | null | undefined, tone: keyof typeof TONE) {
  // To its own background, so it lands on whatever the element looks like by then.
  element?.animate?.([{ backgroundColor: TONE[tone] }, {}], {
    duration: DURATION.grand,
    easing: 'ease-out',
  })
}

/** A number that just became another one grows into its place, never past its own size. */
export function growIn(element: Element | null | undefined) {
  if (!element?.animate || matchMedia('(prefers-reduced-motion: reduce)').matches) return
  element.animate([{ opacity: 0.1, transform: 'scale(0.5)' }, {}], {
    duration: DURATION.moment,
    easing: EASE.thunk,
  })
}

/** Flashes the element this ref is on when the hit points change: red for lost, green for gained. */
export function useHpFlash<Shown extends Element>(hp: number | undefined) {
  const element = useRef<Shown>(null)
  const last = useRef(hp)
  useLayoutEffect(() => {
    const before = last.current
    last.current = hp
    if (before === undefined || hp === undefined || before === hp) return
    flash(element.current, hp < before ? 'hurt' : 'heal')
  }, [hp])
  return element
}
