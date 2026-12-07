import { useEffect, useState } from 'react'

/** Input types that bring up the on-screen keyboard. */
const TYPED = new Set(['text', 'search', 'number', 'tel', 'email', 'url', 'password'])

/** Space kept between a field and the edge of what the keyboard leaves visible. */
const MARGIN = 16

function typesInto(element: Element | null): element is HTMLElement {
  if (element instanceof HTMLTextAreaElement) return true
  if (element instanceof HTMLInputElement) return TYPED.has(element.type)
  return element instanceof HTMLElement && element.isContentEditable
}

/** A phone or tablet, where focusing a field opens a keyboard over the page. */
function onTouchScreen(): boolean {
  return matchMedia('(pointer: coarse)').matches
}

/**
 * Whether a text field has focus on a touch screen, so the on-screen keyboard is up.
 *
 * Phones open the keyboard over the page without shrinking it, and a bar fixed to the bottom
 * of the page then floats over the middle of what is still visible. The sheet hides its bars
 * while this is true. Once the keyboard has settled, the focused field is scrolled into the part
 * of the page the keyboard leaves visible.
 */
export function useTyping(): boolean {
  const [typing, setTyping] = useState(false)

  useEffect(() => {
    const viewport = window.visualViewport
    const reveal = () => {
      const field = document.activeElement
      if (!typesInto(field)) return
      const box = field.getBoundingClientRect()
      const top = viewport ? viewport.offsetTop : 0
      const bottom = top + (viewport ? viewport.height : innerHeight)
      if (box.bottom > bottom - MARGIN) scrollBy({ top: box.bottom - bottom + MARGIN })
      else if (box.top < top + MARGIN) scrollBy({ top: box.top - top - MARGIN })
    }
    const sync = () => setTyping(onTouchScreen() && typesInto(document.activeElement))
    const focused = () => {
      sync()
      // The keyboard slides in after focus; check again once it has.
      setTimeout(reveal, 350)
    }
    // Leaving one field for the next fires focusout first: wait for the new focus to land.
    const blurred = () => setTimeout(sync, 0)
    addEventListener('focusin', focused)
    addEventListener('focusout', blurred)
    viewport?.addEventListener('resize', reveal)
    sync()
    return () => {
      removeEventListener('focusin', focused)
      removeEventListener('focusout', blurred)
      viewport?.removeEventListener('resize', reveal)
    }
  }, [])

  return typing
}
