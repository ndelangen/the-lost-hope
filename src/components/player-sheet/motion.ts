import { useLayoutEffect, useRef, useSyncExternalStore } from 'react'

import type { SheetLook } from '#/lib/player-sheet-look'
import {
  castPace,
  castScale,
  DURATION,
  EASE,
  motionMode,
  type Animations,
  type MotionMode,
} from '#/lib/player-sheet-motion'

/**
 * The sheet's motion, for whatever a stylesheet can't do by itself. Three rules hold everywhere:
 * the state changes first and motion only decorates it, so nothing here ever waits or blocks a
 * tap; only transform and opacity animate; and the mode on `<html data-motion>` decides, so a
 * helper asked to move while motion is off does nothing.
 */

const REDUCED = '(prefers-reduced-motion: reduce)'

function subscribeToPhone(onChange: () => void) {
  const query = matchMedia(REDUCED)
  query.addEventListener('change', onChange)
  return () => query.removeEventListener('change', onChange)
}

/** Whether the phone asks for reduced motion right now. */
export function usePhoneReducesMotion() {
  return useSyncExternalStore(
    subscribeToPhone,
    () => matchMedia(REDUCED).matches,
    () => false,
  )
}

/** The player's Animations setting, worked out against what their phone asks for. */
export function useMotionMode(setting: Animations): MotionMode {
  return motionMode(setting, usePhoneReducesMotion())
}

/**
 * Marks the page as the sheet while it shows: its look and how much it moves, for the sheet's
 * stylesheet. On `<html>`, so the ground reaches behind the bars and the bounce at the page's
 * ends; taken off again when the sheet goes, so no other page is themed.
 */
export function useSheetRoot(look: SheetLook, mode: MotionMode) {
  useLayoutEffect(() => {
    const { dataset } = document.documentElement
    dataset.sheet = look.craft
    if (look.class) dataset.sheetClass = look.class
    else delete dataset.sheetClass
    if (look.inlay) dataset.sheetInlay = look.inlay
    else delete dataset.sheetInlay
    dataset.motion = mode
  }, [look.craft, look.class, look.inlay, mode])
  useLayoutEffect(() => {
    // An iPhone shows a pressed look only on pages that listen for touches.
    const listen = () => undefined
    document.addEventListener('touchstart', listen, { passive: true })
    return () => {
      document.removeEventListener('touchstart', listen)
      const { dataset } = document.documentElement
      delete dataset.sheet
      delete dataset.sheetClass
      delete dataset.sheetInlay
      delete dataset.motion
    }
  }, [])
}

/** How much the sheet moves right now, as the page is marked. */
export function motionNow(): MotionMode {
  const mode = document.documentElement.dataset.motion
  return mode === 'full' || mode === 'calm' ? mode : 'off'
}

type Timing = {
  /** Milliseconds; a `DURATION` by default swift. */
  duration?: number
  delay?: number
  easing?: string
}

/**
 * Play a one-shot on an element and forget it: `full` when the sheet moves, `calm` (fades and
 * colour only) when it should not travel, and nothing when motion is off or the browser can't.
 * It never changes what the element ends as, so a tap during it finds the page as it is.
 */
export function play(
  element: Element | null | undefined,
  frames: { full: Keyframe[]; calm?: Keyframe[] },
  { duration = DURATION.swift, delay = 0, easing = EASE.snap }: Timing = {},
): Animation | undefined {
  const mode = motionNow()
  const keyframes = mode === 'full' ? frames.full : mode === 'calm' ? frames.calm : undefined
  if (!element || !keyframes || typeof element.animate !== 'function') return undefined
  return element.animate(keyframes, {
    duration: mode === 'calm' ? Math.min(duration, 200) : duration,
    delay,
    easing: mode === 'calm' ? 'linear' : easing,
  })
}

/**
 * Do something when a value changes, with what it was before: not when it first shows, so a sheet
 * that loads, a panel that comes back and a row that mounts stay still. It runs before the
 * browser paints the change.
 */
export function useChange<Value>(value: Value, onChange: (before: Value, now: Value) => void) {
  const last = useRef(value)
  const handler = useRef(onChange)
  useLayoutEffect(() => {
    handler.current = onChange
  })
  useLayoutEffect(() => {
    const before = last.current
    if (Object.is(before, value)) return
    last.current = value
    handler.current(before, value)
  }, [value])
}

/**
 * Run once the change on screen has been drawn. A moment's own work (reading where things are,
 * making its sparks) waits for this, so it never delays the frame that shows the new state.
 */
function afterPaint(run: () => void) {
  requestAnimationFrame(() => requestAnimationFrame(run))
}

/** The one layer sparks fly on, made when the first one is thrown. */
function sparkLayer(): HTMLElement {
  const existing = document.querySelector<HTMLElement>('.sheet-sparks')
  if (existing) return existing
  const layer = document.createElement('div')
  layer.className = 'sheet-sparks'
  layer.setAttribute('aria-hidden', 'true')
  document.body.append(layer)
  return layer
}

/** One piece of a spark: its shape, where it starts, and how it flies. */
type Mote = {
  /** Width and height in px. */
  size: [number, number]
  /** A ring instead of a filled shape, with this border in px. */
  ring?: number
  radius?: string
  frames: Keyframe[]
  duration: number
  delay?: number
  easing?: string
}

/**
 * Throw motes from a point on the screen, in one colour. They live on a layer of their own that
 * takes no taps and are gone when they land.
 */
export function throwMotes(at: { x: number; y: number }, colour: string, motes: readonly Mote[]) {
  if (motionNow() !== 'full') return
  const layer = sparkLayer()
  for (const mote of motes) {
    const element = document.createElement('i')
    const [width, height] = mote.size
    Object.assign(element.style, {
      width: `${width}px`,
      height: `${height}px`,
      marginLeft: `${at.x - width / 2}px`,
      marginTop: `${at.y - height / 2}px`,
      borderRadius: mote.radius ?? '50%',
      opacity: '0',
      ...(mote.ring ? { border: `${mote.ring}px solid ${colour}` } : { backgroundColor: colour }),
    })
    layer.append(element)
    if (typeof element.animate !== 'function') {
      element.remove()
      continue
    }
    const animation = element.animate(mote.frames, {
      duration: mote.duration,
      delay: mote.delay ?? 0,
      easing: mote.easing ?? EASE.snap,
    })
    const done = () => element.remove()
    animation.addEventListener('finish', done)
    animation.addEventListener('cancel', done)
  }
}

/** The four small sparks a coal throws as it goes out. */
const EMBERS = [
  [-1, -1],
  [1, -1],
  [-1, 1],
  [1, 1],
] as const

/**
 * A slot going out: the coal flares and throws four sparks while its bead shrinks away (the
 * stylesheet does the bead). `pip` is the dot that was just spent.
 */
export function burnOut(pip: Element | null | undefined) {
  if (!pip || motionNow() === 'off') return
  afterPaint(() => {
    play(
      pip,
      {
        full: [
          { transform: 'scale(1)' },
          { transform: 'scale(1.5)', offset: 0.3 },
          { transform: 'scale(1)' },
        ],
        calm: [{ opacity: 0.4 }, { opacity: 1 }],
      },
      { duration: 260 },
    )
    if (motionNow() !== 'full' || !pip.isConnected) return
    const box = pip.getBoundingClientRect()
    const colour = getComputedStyle(pip).color
    throwMotes(
      { x: box.left + box.width / 2, y: box.top + box.height / 2 },
      colour,
      EMBERS.map(([x, y]) => ({
        size: [3, 3] as [number, number],
        duration: 260,
        frames: [
          { opacity: 1, transform: 'translate(0, 0) scale(1)' },
          { opacity: 0, transform: `translate(${x * 13}px, ${y * 13}px) scale(0.4)` },
        ],
      })),
    )
  })
}

/** What a cast throws, by what the spell is for. */
export type SparkKind = 'damage' | 'healing' | 'utility'

/** Evenly round a circle: the unit vector of mote `index` of `count`, turned by `turn` degrees. */
const around = (index: number, count: number, turn = 0) => {
  const angle = ((index / count) * 360 + turn) * (Math.PI / 180)
  return { x: Math.cos(angle), y: Math.sin(angle) }
}

/** The motes of each kind of spark, at size `k` and at pace `t` (how long, next to its own length). */
const SPARKS: Record<SparkKind, (k: number, t: number) => Mote[]> = {
  // A strike: one ring bursts out and six darts fly from it.
  damage: (k, t) => [
    {
      size: [38, 38],
      ring: 2.5,
      duration: 300 * t,
      frames: [
        { opacity: 0.95, transform: 'scale(0.5)' },
        { opacity: 0, transform: `scale(${1.6 * k})` },
      ],
    },
    ...Array.from({ length: 6 }, (_, index): Mote => {
      const { x, y } = around(index, 6, -90)
      const far = 38 * k
      return {
        size: [11, 3],
        radius: '2px',
        duration: 280 * t,
        delay: 20,
        frames: [
          {
            opacity: 1,
            transform: `translate(${x * 12}px, ${y * 12}px) rotate(${(index / 6) * 360 - 90}deg) scaleX(1)`,
          },
          {
            opacity: 0,
            transform: `translate(${x * far}px, ${y * far}px) rotate(${(index / 6) * 360 - 90}deg) scaleX(0.3)`,
          },
        ],
      }
    }),
  ],
  // A mending: motes rise, and a ring settles inward.
  healing: (k, t) => [
    {
      size: [44, 44],
      ring: 2,
      duration: 420 * t,
      easing: EASE.out,
      frames: [
        { opacity: 0, transform: `scale(${1.5 * k})` },
        { opacity: 0.9, offset: 0.4 },
        { opacity: 0, transform: 'scale(0.7)' },
      ],
    },
    ...Array.from({ length: 5 }, (_, index): Mote => {
      const x = (index - 2) * 8
      return {
        size: [5, 5],
        duration: 380 * t,
        delay: index * 28,
        frames: [
          { opacity: 0, transform: `translate(${x}px, 8px) scale(0.6)` },
          { opacity: 1, offset: 0.3 },
          { opacity: 0, transform: `translate(${x * 1.3}px, ${-32 * k}px) scale(1)` },
        ],
      }
    }),
  ],
  // A working: one ward opens and lingers, with a second a beat behind.
  utility: (k, t) => [
    {
      size: [40, 40],
      ring: 2.5,
      duration: 340 * t,
      frames: [
        { opacity: 0.95, transform: 'scale(0.55)' },
        { opacity: 0.7, transform: `scale(${1.25 * k})`, offset: 0.6 },
        { opacity: 0, transform: `scale(${1.4 * k})` },
      ],
    },
    {
      size: [40, 40],
      ring: 1.5,
      duration: 340 * t,
      delay: 70,
      frames: [
        { opacity: 0.7, transform: 'scale(0.55)' },
        { opacity: 0, transform: `scale(${1.1 * k})` },
      ],
    },
  ],
}

/**
 * The moment of a cast, on the icon tile of the row that was cast from: the tile is thrown in the
 * craft's hand (the stylesheet says how far it turns, slips and grows) and a spark of the spell's
 * kind flies from it, bigger for a higher level. Calm flashes the tile instead.
 *
 * Call it in the tap, before the state changes. It plays right after the change is drawn, so the
 * spark starts where the tile is once the row has closed and the tap's own frame carries nothing
 * but the new state. Should the row be gone by then, the spark still flies from where the tile
 * was.
 */
export function castFlourish(tile: Element | null | undefined, kind: SparkKind, level: number) {
  const mode = motionNow()
  if (!tile || mode === 'off') return
  if (mode === 'calm') {
    play(tile, { full: [], calm: [{ opacity: 0.35 }, { opacity: 1 }] }, { duration: 200 })
    return
  }
  const k = castScale(level)
  const before = tile.getBoundingClientRect()
  const style = getComputedStyle(tile)
  const colour = style.color
  const turn = style.getPropertyValue('--throw-turn').trim() || '0deg'
  const slip = style.getPropertyValue('--throw-x').trim() || '0px'
  const grow = Number(style.getPropertyValue('--throw-grow')) || 1.16
  const easing = style.getPropertyValue('--ease-hand').trim() || EASE.snap
  afterPaint(() => {
    const box = tile.isConnected ? tile.getBoundingClientRect() : before
    play(
      tile,
      {
        full: [
          { transform: 'translateX(0) rotate(0deg) scale(1)' },
          {
            transform: `translateX(${slip}) rotate(${turn}) scale(${1 + (grow - 1) * k})`,
            offset: 0.35,
          },
          { transform: 'translateX(0) rotate(0deg) scale(1)' },
        ],
      },
      { duration: DURATION.moment, easing },
    )
    throwMotes(
      { x: box.left + box.width / 2, y: box.top + box.height / 2 },
      colour,
      SPARKS[kind](k, castPace(level)),
    )
  })
}
