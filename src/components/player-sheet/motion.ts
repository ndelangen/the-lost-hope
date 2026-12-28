import { useLayoutEffect, useRef, useSyncExternalStore } from 'react'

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
 * Marks the page as the sheet while it shows: that it is the sheet and how much it moves, for the sheet's
 * stylesheet. On `<html>`, so the ground reaches behind the bars and the bounce at the page's
 * ends; taken off again when the sheet goes, so no other page is themed.
 */
export function useSheetRoot(mode: MotionMode) {
  useLayoutEffect(() => {
    const { dataset } = document.documentElement
    dataset.sheet = ''
    dataset.motion = mode
  }, [mode])
  useLayoutEffect(() => {
    // An iPhone shows a pressed look only on pages that listen for touches.
    const listen = () => undefined
    document.addEventListener('touchstart', listen, { passive: true })
    return () => {
      document.removeEventListener('touchstart', listen)
      const { dataset } = document.documentElement
      delete dataset.sheet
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
  if (!element || !keyframes?.length || typeof element.animate !== 'function') return undefined
  // Tapped again before it ended: the new one starts over in place of the old.
  playing.get(element)?.cancel()
  const animation = element.animate(keyframes, {
    duration: mode === 'calm' ? Math.min(duration, CALM_MOST) : duration,
    delay,
    easing: mode === 'calm' ? 'linear' : easing,
  })
  playing.set(element, animation)
  return animation
}

/** The one-shot playing on an element, so the next one on it can take its place. */
const playing = new WeakMap<Element, Animation>()

/** The longest a calm fade takes. */
const CALM_MOST = 200

/** A count that changed: it rolls in from below when it went up, from above when it went down. */
export function tick(element: Element | null | undefined, direction: 'up' | 'down' = 'up') {
  play(
    element,
    {
      full: [
        { opacity: 0.2, transform: `translateY(${direction === 'up' ? 6 : -6}px) scale(0.86)` },
        { opacity: 1, transform: 'translateY(0) scale(1)' },
      ],
      calm: [{ opacity: 0.3 }, { opacity: 1 }],
    },
    { duration: DURATION.swift, easing: EASE.thunk },
  )
}

/** Something that seats itself: it comes down from `from` times its size. Calm fades it in. */
export function pop(element: Element | null | undefined, from = 1.3, easing: string = EASE.thunk) {
  play(
    element,
    {
      full: [{ transform: `scale(${from})` }, { transform: 'scale(1)' }],
      calm: [{ opacity: 0.35 }, { opacity: 1 }],
    },
    { duration: DURATION.swift, easing },
  )
}

/** The colours a wash comes in: one per concept, and the sheet's own ink. */
export type WashTone = 'hurt' | 'heal' | 'temp' | 'cond' | 'conc' | 'ink'

/** Run when an animation is over, however it ended. */
function whenOver(animation: Animation, run: () => void) {
  animation.addEventListener('finish', run)
  animation.addEventListener('cancel', run)
}

/**
 * A wash of colour over an element that fades at once: what just happened to it, in the colour of
 * what it was. It is the whole of a calm moment. The element has to be positioned. Where a wash
 * is part of the element (a `.sheet-wash` child, for a place that is hit often) that one is used
 * and nothing is added to the page; anywhere else one is put on for the moment.
 */
export function wash(element: Element | null | undefined, tone: WashTone, strength = 0.36) {
  if (!element || motionNow() === 'off') return
  const own = element.querySelector<HTMLElement>(':scope > .sheet-wash')
  const layer = own ?? document.createElement('i')
  if (!own) {
    layer.className = 'sheet-wash'
    layer.setAttribute('aria-hidden', 'true')
    element.append(layer)
  }
  layer.dataset.tone = tone
  const fade = [{ opacity: strength }, { opacity: 0 }]
  const animation = play(
    layer,
    { full: fade, calm: fade },
    { duration: DURATION.moment, easing: 'ease-out' },
  )
  if (own) return
  if (animation) whenOver(animation, () => layer.remove())
  else layer.remove()
}

/**
 * A number that lifts off where it changed and is gone: "−12" for a hit, "+7" for healing.
 * `mark` stands where it starts and shows nothing by itself (`.sheet-lift`); it is part of the
 * page, so a number costs no layout of anything else. It rises no further than the line it is
 * on, so it never leaves the box that holds it. `grand` is for the big moments. Calm shows it in
 * place without the travel, a little longer than other fades so it can be read.
 */
export function lift(
  mark: Element | null | undefined,
  text: string,
  { delay = 0, grand = false }: { delay?: number; grand?: boolean } = {},
) {
  const mode = motionNow()
  if (!mark || mode === 'off' || typeof mark.animate !== 'function') return undefined
  mark.textContent = text
  playing.get(mark)?.cancel()
  const animation = mark.animate(
    mode === 'full'
      ? [
          { opacity: 0, transform: 'translateY(6px) scale(0.7)' },
          { opacity: 1, transform: 'translateY(1px) scale(1.14)', offset: 0.2 },
          { opacity: 1, transform: 'translateY(-2px) scale(1)', offset: 0.7 },
          { opacity: 0, transform: 'translateY(-4px) scale(1)' },
        ]
      : [{ opacity: 0 }, { opacity: 1, offset: 0.2 }, { opacity: 1, offset: 0.7 }, { opacity: 0 }],
    { duration: grand && mode === 'full' ? DURATION.grand : DURATION.moment, delay },
  )
  playing.set(mark, animation)
  return animation
}

/**
 * Something steps aside for as long as `animation` runs and is back as it ends: the hint that
 * stands where a lifted number shows.
 */
export function stepAside(element: Element | null | undefined, animation: Animation | undefined) {
  if (!element || !animation || typeof element.animate !== 'function') return
  const { duration, delay } = animation.effect?.getComputedTiming() ?? {}
  if (typeof duration !== 'number') return
  playing.get(element)?.cancel()
  playing.set(
    element,
    element.animate([{ opacity: 0 }, { opacity: 0, offset: 0.9 }, { opacity: 1 }], {
      duration: duration + (delay ?? 0),
    }),
  )
}

/** How something arrives: where it comes from, and how it settles. */
type Arrival = {
  /** Where it starts, as CSS lengths away from its place. */
  x?: string
  y?: string
  /** How big it starts, next to its own size. */
  scale?: number
  duration?: number
  easing?: string
}

/**
 * Something arrives on the sheet: it comes in from `arrival` and settles as what it is. Calm only
 * fades it in. It plays once, as the element is put on the page, in the way the sheet moves at
 * that moment: nothing in the stylesheet ties it to the Animations setting, so changing that
 * setting never plays an arrival again. Nothing has an exit: what goes, goes at once.
 *
 * It keeps its last frame, which is the element as it is: an arrival that let go when it was
 * over would have the page laid out once more for every toast, sheet and opened row.
 */
function arrive(element: Element | null, arrival: Arrival) {
  const mode = motionNow()
  if (!element || mode === 'off' || typeof element.animate !== 'function') return
  const { x = '0px', y = '0px', scale = 1, duration = DURATION.swift, easing = EASE.snap } = arrival
  element.animate(
    // Only where it starts: it ends as the element is, whatever that is by then.
    [
      mode === 'full'
        ? { offset: 0, opacity: 0, transform: `translate(${x}, ${y}) scale(${scale})` }
        : { offset: 0, opacity: 0 },
    ],
    mode === 'full'
      ? { duration, easing, fill: 'both' }
      : { duration: DURATION.tick, easing: 'linear', fill: 'both' },
  )
}

/** How long after the line before it a line of a list arrives, and after how many no later. */
const LINE_STEP = 40
const LINES_MOST = 8

/**
 * The ways things arrive, each as the `ref` of what arrives: `<div ref={ENTER.open}>`. React
 * calls it once when the element is put on the page.
 */
export const ENTER = {
  /** What opens under a row settles in from the row. */
  open: (element: Element | null) => arrive(element, { y: '-6px' }),
  /** What opens over the sheet, from the bar it hangs under. */
  drop: (element: Element | null) => arrive(element, { y: '-8px', scale: 0.97 }),
  /** A sheet that rises from the bottom edge over the page. */
  rise: (element: Element | null) => arrive(element, { y: '100%', duration: DURATION.settle }),
  /** The toast, from just under where it stands. */
  toast: (element: Element | null) => arrive(element, { y: '14px' }),
  /** A card at the top of the panel: what a rest gave back, what to remember now. */
  card: (element: Element | null) =>
    arrive(element, { y: '-10px', duration: DURATION.settle, easing: EASE.thunk }),
  /** What only fades in, such as the dim behind a sheet. */
  fade: (element: Element | null) => arrive(element, {}),
  /**
   * A list whose lines arrive one after the other, such as what a rest gave back. Every line
   * runs for as long as the whole list takes and waits its turn inside that, so the page is
   * restyled once when they start and once when they are done, not once per line.
   */
  lines: (list: Element | null) => {
    const mode = motionNow()
    if (!list || mode === 'off' || typeof list.animate !== 'function') return
    const rows = [...list.children]
    const each = mode === 'full' ? DURATION.swift : DURATION.tick
    const waits = rows.map((_, index) => Math.min(index + 1, LINES_MOST) * LINE_STEP)
    const whole = Math.max(0, ...waits) + each
    const from = { opacity: 0, transform: mode === 'full' ? 'translateY(6px)' : 'none' }
    rows.forEach((row, index) => {
      row.animate(
        [
          { offset: 0, ...from },
          {
            offset: waits[index]! / whole,
            ...from,
            easing: mode === 'full' ? EASE.snap : 'linear',
          },
          { offset: (waits[index]! + each) / whole, opacity: 1, transform: 'none' },
          { offset: 1, opacity: 1, transform: 'none' },
        ],
        { duration: whole, fill: 'backwards' },
      )
    })
  },
} as const

/** Stop the one-shot playing on an element, when what it showed is no longer so. */
export function still(element: Element | null | undefined) {
  if (element) playing.get(element)?.cancel()
}

const flagTimers = new WeakMap<HTMLElement, Map<string, ReturnType<typeof setTimeout>>>()

/**
 * Mark an element for a moment: `data-<name>` is set now and taken off again after `ms`, for a
 * rule in the stylesheet that should only hold while something arrives.
 */
export function flagFor(
  element: HTMLElement | null | undefined,
  name: string,
  value: string,
  ms: number,
) {
  if (!element) return
  const timers = flagTimers.get(element) ?? new Map<string, ReturnType<typeof setTimeout>>()
  flagTimers.set(element, timers)
  clearTimeout(timers.get(name))
  element.dataset[name] = value
  timers.set(
    name,
    setTimeout(() => delete element.dataset[name], ms),
  )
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
 * Do something for each flag in a list that just turned on, by where it stands: not for the ones
 * that are on when the list first shows.
 */
export function useTurnedOn(flags: readonly boolean[], each: (index: number) => void) {
  useChange(flags.map((flag) => (flag ? '1' : '0')).join(''), (before, now) => {
    for (let index = 0; index < now.length; index += 1)
      if (now[index] === '1' && before[index] !== '1') each(index)
  })
}

/**
 * Run once the change on screen has been drawn. A moment's own work (reading where things are,
 * making its sparks) waits for this, so it never delays the frame that shows the new state.
 */
export function afterPaint(run: () => void) {
  requestAnimationFrame(() => requestAnimationFrame(run))
}

/** The one layer sparks fly on, made when the first one is thrown. */
export function sparkLayer(): HTMLElement {
  const existing = document.querySelector<HTMLElement>('.sheet-sparks')
  if (existing) return existing
  const layer = document.createElement('div')
  layer.className = 'sheet-sparks'
  layer.setAttribute('aria-hidden', 'true')
  document.body.append(layer)
  return layer
}

/** One piece of a spark: its shape, where it starts, and how it flies. */
export type Mote = {
  /** Width and height in px. */
  size: [number, number]
  /** A ring instead of a filled shape, with this border in px. */
  ring?: number
  radius?: string
  /** A mote that starts a beat late or lands early says so with `offset` in its frames. */
  frames: Keyframe[]
  easing?: string
}

/**
 * Throw motes from a point on the screen, in one colour. They live on a layer of their own that
 * takes no taps and are gone when they land.
 *
 * Every mote of a throw flies for the same `duration` and starts at once: motes that started and
 * ended at times of their own had the page restyled once for each of them. What tells them apart
 * is how far they go.
 */
export function throwMotes(
  at: { x: number; y: number },
  colour: string,
  duration: number,
  motes: readonly Mote[],
) {
  if (motionNow() !== 'full') return
  const layer = sparkLayer()
  const thrown: HTMLElement[] = []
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
    thrown.push(element)
  }
  layer.append(...thrown)
  const land = () => {
    for (const element of thrown.splice(0)) element.remove()
  }
  let last: Animation | undefined
  thrown.forEach((element, index) => {
    if (typeof element.animate !== 'function') return
    last = element.animate(motes[index]!.frames, {
      duration,
      easing: motes[index]!.easing ?? EASE.snap,
    })
  })
  // They all end in the same frame: one of them takes the whole throw off the page.
  if (last) whenOver(last, land)
  else land()
}

/** How long a coal takes to go out: its flare and its sparks are over together. */
const BURN_MS = 260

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
      { duration: BURN_MS },
    )
    if (motionNow() !== 'full' || !pip.isConnected) return
    const box = pip.getBoundingClientRect()
    const colour = getComputedStyle(pip).color
    throwMotes(
      { x: box.left + box.width / 2, y: box.top + box.height / 2 },
      colour,
      BURN_MS,
      EMBERS.map(([x, y]) => ({
        size: [3, 3] as [number, number],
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
export const around = (index: number, count: number, turn = 0) => {
  const angle = ((index / count) * 360 + turn) * (Math.PI / 180)
  return { x: Math.cos(angle), y: Math.sin(angle) }
}

/**
 * Each kind of spark at size `k`: how long it flies before its pace is counted in, and its motes.
 */
const SPARKS: Record<SparkKind, { duration: number; motes: (k: number) => Mote[] }> = {
  // A strike: one ring bursts out and six darts fly from it.
  damage: {
    duration: 300,
    motes: (k) => [
      {
        size: [38, 38],
        ring: 2.5,
        frames: [
          { opacity: 0.95, transform: 'scale(0.5)' },
          { opacity: 0, transform: `scale(${1.6 * k})` },
        ],
      },
      ...Array.from({ length: 6 }, (_, index): Mote => {
        const { x, y } = around(index, 6, -90)
        const far = 38 * k
        const turn = (index / 6) * 360 - 90
        return {
          size: [11, 3],
          radius: '2px',
          frames: [
            {
              opacity: 1,
              transform: `translate(${x * 12}px, ${y * 12}px) rotate(${turn}deg) scaleX(1)`,
            },
            {
              opacity: 0,
              transform: `translate(${x * far}px, ${y * far}px) rotate(${turn}deg) scaleX(0.3)`,
            },
          ],
        }
      }),
    ],
  },
  // A mending: motes rise, the middle one highest, and a ring settles inward.
  healing: {
    duration: 420,
    motes: (k) => [
      {
        size: [44, 44],
        ring: 2,
        easing: EASE.out,
        frames: [
          { opacity: 0, transform: `scale(${1.5 * k})` },
          { opacity: 0.9, offset: 0.4 },
          { opacity: 0, transform: 'scale(0.7)' },
        ],
      },
      ...Array.from({ length: 5 }, (_, index): Mote => {
        const x = (index - 2) * 8
        const high = (36 - Math.abs(index - 2) * 7) * k
        return {
          size: [5, 5],
          frames: [
            { opacity: 0, transform: `translate(${x}px, 8px) scale(0.6)` },
            { opacity: 1, offset: 0.3 },
            { opacity: 0, transform: `translate(${x * 1.3}px, ${-high}px) scale(1)` },
          ],
        }
      }),
    ],
  },
  // A working: one ward opens and lingers, with a second a beat behind.
  utility: {
    duration: 380,
    motes: (k) => [
      {
        size: [40, 40],
        ring: 2.5,
        frames: [
          { opacity: 0.95, transform: 'scale(0.55)' },
          { opacity: 0.7, transform: `scale(${1.25 * k})`, offset: 0.55 },
          { opacity: 0, transform: `scale(${1.4 * k})`, offset: 0.9 },
          { opacity: 0, transform: `scale(${1.4 * k})` },
        ],
      },
      {
        size: [40, 40],
        ring: 1.5,
        frames: [
          { opacity: 0, transform: 'scale(0.55)' },
          { opacity: 0.7, transform: 'scale(0.55)', offset: 0.18 },
          { opacity: 0, transform: `scale(${1.1 * k})` },
        ],
      },
    ],
  },
}

/** How far a cast throws the tile: degrees it turns, and how much it grows. */
const THROW = { turn: 12, grow: 0.2 } as const

/**
 * The moment of a cast, on the icon tile of the row that was cast from: the tile is thrown and a
 * spark of the spell's kind flies from it, bigger for a higher level. Calm flashes the tile instead.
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
  const colour = getComputedStyle(tile).color
  afterPaint(() => {
    const box = tile.isConnected ? tile.getBoundingClientRect() : before
    play(
      tile,
      {
        full: [
          { transform: 'rotate(0deg) scale(1)' },
          {
            transform: `rotate(${THROW.turn}deg) scale(${1 + THROW.grow * k})`,
            offset: 0.35,
          },
          { transform: 'rotate(0deg) scale(1)' },
        ],
      },
      { duration: DURATION.moment, easing: EASE.snap },
    )
    const spark = SPARKS[kind]
    throwMotes(
      { x: box.left + box.width / 2, y: box.top + box.height / 2 },
      colour,
      spark.duration * castPace(level),
      spark.motes(k),
    )
  })
}
