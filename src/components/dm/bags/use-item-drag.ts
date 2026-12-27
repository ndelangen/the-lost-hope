import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'

/** The entry that is picked up: whose bag it is in, and which entry. */
export type DragSource = { owner: string; id: string }

/** How far the pointer travels before a press becomes a drag, in pixels. */
const SLACK = 6

/**
 * Picks an item up with the mouse and carries it to a bag's face: a copy of its picture follows
 * the pointer, anything marked `data-drop-owner` takes it, and it flies into the face it is let
 * go on or back to its slot.
 */
export function useItemDrag(onDrop: (from: DragSource, to: string) => void) {
  const ghost = useRef<HTMLDivElement>(null)
  const [dragging, setDragging] = useState<DragSource>()
  const [over, setOver] = useState<string>()
  const [landed, setLanded] = useState<string>()
  /** A drag just ended: the click that follows it opens nothing. */
  const dragged = useRef(false)
  const stop = useRef<() => void>(undefined)
  const drop = useRef(onDrop)
  drop.current = onDrop

  useEffect(() => () => stop.current?.(), [])
  useEffect(() => {
    if (!landed) return undefined
    const timer = setTimeout(() => setLanded(undefined), 600)
    return () => clearTimeout(timer)
  }, [landed])

  const start = (event: ReactPointerEvent<HTMLElement>, source: DragSource) => {
    if (event.button !== 0) return
    dragged.current = false
    const slot = event.currentTarget
    const art = slot.querySelector<HTMLElement>('[data-art]') ?? slot
    const from = { x: event.clientX, y: event.clientY }
    let live = false
    let target: string | undefined
    let half = 0

    const place = (x: number, y: number) => {
      if (ghost.current) ghost.current.style.transform = `translate(${x - half}px, ${y - half}px)`
    }
    const end = () => {
      stop.current?.()
      stop.current = undefined
      if (ghost.current) {
        ghost.current.removeAttribute('data-on')
        ghost.current.replaceChildren()
      }
      setDragging(undefined)
      setOver(undefined)
    }
    /** Flies the picture to the middle of `to`, shrinking into it or settling back. */
    const fly = (to: Element, into: boolean, then: () => void) => {
      const box = to.getBoundingClientRect()
      const flight = ghost.current?.animate(
        [
          {},
          {
            transform: `translate(${box.left + box.width / 2 - half}px, ${box.top + box.height / 2 - half}px) scale(${into ? 0.3 : 1})`,
            opacity: into ? 0.3 : 1,
          },
        ],
        { duration: into ? 170 : 220, easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)' },
      )
      if (flight) flight.addEventListener('finish', then)
      else then()
    }
    const move = (moved: PointerEvent) => {
      if (!live) {
        if (Math.hypot(moved.clientX - from.x, moved.clientY - from.y) < SLACK) return
        live = true
        dragged.current = true
        half = art.getBoundingClientRect().width / 2
        if (ghost.current) {
          ghost.current.replaceChildren(art.cloneNode(true))
          ghost.current.style.width = `${half * 2}px`
          ghost.current.style.height = `${half * 2}px`
          ghost.current.setAttribute('data-on', '')
        }
        setDragging(source)
      }
      place(moved.clientX, moved.clientY)
      const found = document
        .elementFromPoint(moved.clientX, moved.clientY)
        ?.closest<HTMLElement>('[data-drop-owner]')?.dataset.dropOwner
      const next = found === source.owner ? undefined : found
      if (next !== target) {
        target = next
        setOver(next)
      }
    }
    const up = () => {
      stop.current?.()
      stop.current = undefined
      if (!live) return
      const to = target
      const face = to ? document.querySelector(`[data-drop-owner="${CSS.escape(to)}"]`) : undefined
      if (to && face)
        fly(face, true, () => {
          end()
          setLanded(to)
          drop.current(source, to)
        })
      else fly(art, false, end)
    }
    const key = (pressed: KeyboardEvent) => {
      if (pressed.key !== 'Escape' || !live) return
      stop.current?.()
      stop.current = undefined
      fly(art, false, end)
    }

    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
    window.addEventListener('pointercancel', up)
    window.addEventListener('keydown', key)
    stop.current = () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      window.removeEventListener('pointercancel', up)
      window.removeEventListener('keydown', key)
    }
  }

  return {
    /** The element the carried picture is drawn in; put it once on the page. */
    ghost,
    dragging,
    /** The bag the pointer is over, when it would take the item. */
    over,
    /** The bag an item just landed in, for a moment. */
    landed,
    start,
    /** Whether the click now being handled only ended a drag. */
    endedDrag: () => {
      const was = dragged.current
      dragged.current = false
      return was
    },
  }
}
