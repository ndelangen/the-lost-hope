import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from 'react'

/**
 * The entry that is picked up: whose bag it is in, which entry, how many there are, and the drop
 * targets that won't take it, such as the place it already sits in.
 */
export type DragSource = { owner: string; id: string; count: number; stays: readonly string[] }

/** How many go over, on the carried picture's corner; a stack also says how to send fewer. */
const BADGE =
  'bg-primary text-primary-foreground absolute -right-2 -bottom-2 rounded-full px-1.5 text-xs font-semibold whitespace-nowrap tabular-nums'
const HINT =
  'bg-card text-muted-foreground border-border absolute top-full left-1/2 mt-3 -translate-x-1/2 rounded-md border px-1.5 py-0.5 text-[11px] whitespace-nowrap'

/** How far the pointer travels before a press becomes a drag, in pixels. */
const SLACK = 6

/**
 * Picks an item up with the mouse and carries it to a bag's face: a copy of its picture follows
 * the pointer, the nearest thing marked `data-drop-owner` takes it, and it flies into what it is let go
 * on or back to its slot. A stack goes whole, unless the wheel or the arrow keys count it down on
 * the way. A finger scrolls the page instead: touch screens hand things over with buttons.
 */
export function useItemDrag(onDrop: (from: DragSource, to: string, amount: number) => void) {
  const ghost = useRef<HTMLDivElement>(null)
  const [dragging, setDragging] = useState<DragSource>()
  const [over, setOver] = useState<string>()
  const [landed, setLanded] = useState<string>()
  /** A drag just ended: the click that follows it opens nothing. */
  const dragged = useRef(false)
  const stop = useRef<() => void>(undefined)
  /** Clears the picture of a drag whose release never arrived. */
  const quit = useRef<() => void>(undefined)
  /** Counts the drags, so one that is still flying home leaves the next one alone. */
  const run = useRef(0)
  const drop = useRef(onDrop)
  drop.current = onDrop

  useEffect(() => () => stop.current?.(), [])
  useEffect(() => {
    if (!landed) return undefined
    const timer = setTimeout(() => setLanded(undefined), 600)
    return () => clearTimeout(timer)
  }, [landed])

  const start = useCallback((event: ReactPointerEvent<HTMLElement>, source: DragSource) => {
    if (event.button !== 0 || event.pointerType !== 'mouse') return
    // A press whose release never arrived still listens: end it before this one starts.
    stop.current?.()
    stop.current = undefined
    quit.current?.()
    dragged.current = false
    // Set once the press becomes a drag: a plain click leaves an earlier drag's ending alone.
    let mine = -1
    const slot = event.currentTarget
    const art = slot.querySelector<HTMLElement>('[data-art]') ?? slot
    const from = { x: event.clientX, y: event.clientY }
    let live = false
    let target: string | undefined
    let half = 0
    let some = source.count
    const badge = document.createElement('b')
    badge.className = BADGE
    const hint = document.createElement('small')
    hint.className = HINT
    hint.textContent = 'Scroll for fewer'
    const count = (next: number) => {
      some = Math.min(Math.max(next, 1), source.count)
      badge.textContent = some === source.count ? String(some) : `${some} of ${source.count}`
    }

    const place = (x: number, y: number) => {
      if (ghost.current) ghost.current.style.transform = `translate(${x - half}px, ${y - half}px)`
    }
    const end = () => {
      // A new drag has started meanwhile: the picture and the state are its own now.
      if (run.current !== mine) return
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
        run.current += 1
        mine = run.current
        dragged.current = true
        half = art.getBoundingClientRect().width / 2
        if (ghost.current) {
          ghost.current.replaceChildren(
            art.cloneNode(true),
            ...(source.count > 1 ? [badge, hint] : []),
          )
          ghost.current.style.width = `${half * 2}px`
          ghost.current.style.height = `${half * 2}px`
          ghost.current.setAttribute('data-on', '')
        }
        count(source.count)
        setDragging(source)
      }
      place(moved.clientX, moved.clientY)
      const found = document
        .elementFromPoint(moved.clientX, moved.clientY)
        ?.closest<HTMLElement>('[data-drop-owner]')?.dataset.dropOwner
      const next = found !== undefined && source.stays.includes(found) ? undefined : found
      if (next !== target) {
        target = next
        setOver(next)
      }
    }
    const up = () => {
      stop.current?.()
      stop.current = undefined
      if (!live) return
      // The flag is for the click this release makes; without one it must not swallow the next.
      setTimeout(() => (dragged.current = false), 0)
      const to = target
      const face = to ? document.querySelector(`[data-drop-owner="${CSS.escape(to)}"]`) : undefined
      if (to && face)
        fly(face, true, () => {
          end()
          setLanded(to)
          drop.current(source, to, some)
        })
      else fly(art, false, end)
    }
    /** The browser took the pointer away: nothing is dropped, the picture goes home. */
    const cancel = () => {
      stop.current?.()
      stop.current = undefined
      if (!live) return
      dragged.current = false
      fly(art, false, end)
    }
    const wheel = (turned: WheelEvent) => {
      // One thing has nothing to count: the wheel scrolls the page as ever.
      if (!live || source.count < 2) return
      turned.preventDefault()
      count(some + (turned.deltaY > 0 ? -1 : 1))
    }
    const key = (pressed: KeyboardEvent) => {
      if (!live) return
      if (source.count > 1 && (pressed.key === 'ArrowDown' || pressed.key === 'ArrowUp')) {
        pressed.preventDefault()
        count(some + (pressed.key === 'ArrowDown' ? -1 : 1))
      }
      if (pressed.key !== 'Escape') return
      stop.current?.()
      stop.current = undefined
      // The button is still down: the flag lasts until the click its release makes.
      window.addEventListener('pointerup', () => setTimeout(() => (dragged.current = false), 0), {
        once: true,
      })
      fly(art, false, end)
    }

    quit.current = () => {
      if (live) end()
    }
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
    window.addEventListener('pointercancel', cancel)
    window.addEventListener('keydown', key)
    window.addEventListener('wheel', wheel, { passive: false })
    stop.current = () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      window.removeEventListener('pointercancel', cancel)
      window.removeEventListener('keydown', key)
      window.removeEventListener('wheel', wheel)
    }
  }, [])
  const endedDrag = useCallback(() => {
    const was = dragged.current
    dragged.current = false
    return was
  }, [])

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
    endedDrag,
  }
}
