import { DURATION, EASE, signedChange, type VitalsChange } from '#/lib/player-sheet-motion'

import { PANEL_PART } from './layout'
import {
  afterPaint,
  around,
  flagFor,
  lift,
  motionNow,
  play,
  pop,
  sparkLayer,
  stepAside,
  still,
  throwMotes,
  tick,
  wash,
  type Mote,
} from './motion'

/**
 * The sheet's moments beside the cast: what plays when you are hit or healed, drop and get up,
 * hold a spell and lose it, rest, and are inspired. Each is built from the pieces in `motion.ts`
 * and keeps their rules: the state is already on screen, nothing waits for these, and with motion
 * off they do nothing.
 */

/** How the HP box is knocked by a hit: how far to either side, turn by turn, and for how long. */
const RECOIL = {
  // Temp HP took all of it.
  soaked: { swings: [-2, 1, 0], duration: DURATION.swift },
  light: { swings: [-5, 3, -1, 0], duration: DURATION.settle },
  heavy: { swings: [-10, 8, -5, 2, 0], duration: DURATION.moment },
  down: { swings: [-13, 11, -8, 5, -2, 0], duration: DURATION.grand },
} as const

function recoil(box: Element | null, weight: keyof typeof RECOIL) {
  const { swings, duration } = RECOIL[weight]
  play(
    box,
    {
      full: [0, ...swings].map((x, index) => ({
        // A hard blow also pushes the box down into the page for its first swing.
        transform: `translate(${x}px, ${index === 1 && weight !== 'soaked' ? swings.length - 2 : 0}px)`,
        easing: 'ease-out',
      })),
    },
    { duration },
  )
}

/** Where a change in hit points shows on the HP box: the number, and the marks numbers lift from. */
export type VitalsMarks = {
  number: Element | null
  lost: Element | null
  gained: Element | null
  temp: Element | null
  /** The hint that stands where the numbers lift: it steps aside for them. */
  hint: Element | null
}

/**
 * Your hit points or temp HP changed, by your own tap or by the DM. On the HP box: what was lost
 * or gained lifts beside the number in its colour, a hit knocks the box (harder over a quarter of
 * your maximum, hardest when it drops you) and healing lets it breathe once. Temp HP you are
 * given seats its own tag; temp HP that takes a whole hit lifts in its own colour and only nudges
 * the box; when a hit gets through it, the one number is what got through.
 *
 * A change you took back (`undone`) is neither a hit nor healing: the number only ticks, and the
 * bar moves without the ghost of what was lost.
 */
export function vitalsMoment(
  marks: VitalsMarks,
  { hp, temp, weight }: VitalsChange,
  undone: boolean,
) {
  const { number } = marks
  if (!number || motionNow() === 'off') return
  const box = number.closest<HTMLElement>('[data-hp]')
  if (undone) {
    // Healing taken back leaves no ghost of hit points lost: the bar only shortens.
    if (hp < 0) flagFor(box, 'undone', '', DURATION.settle)
    if (hp) tick(number, hp > 0 ? 'up' : 'down')
    if (temp) tick(box?.querySelector('[data-temp]'), temp > 0 ? 'up' : 'down')
    return
  }
  // One number at a time lifts, and the others make way for it.
  const lifted = (mark: Element | null, text: string, grand = false) => {
    for (const other of [marks.lost, marks.gained, marks.temp]) if (other !== mark) still(other)
    stepAside(marks.hint, lift(mark, text, { grand }))
  }
  if (temp > 0) pop(box?.querySelector('[data-temp]'), 0.6)
  if (!hp) {
    if (!temp) return
    wash(box, 'temp')
    if (temp < 0) {
      lifted(marks.temp, `${signedChange(temp)} temp`)
      recoil(box, 'soaked')
    }
    return
  }
  tick(number, hp > 0 ? 'up' : 'down')
  // As long as the box itself moves, so both are over in the same frame.
  lifted(hp > 0 ? marks.gained : marks.lost, signedChange(hp), weight === 'down' || weight === 'up')
  if (hp < 0) {
    wash(box, 'hurt', weight === 'light' ? 0.3 : 0.5)
    recoil(box, weight === 'up' ? 'light' : weight)
    return
  }
  wash(box, 'heal')
  const up = weight === 'up'
  play(
    box,
    {
      full: [
        { transform: 'scale(1)' },
        { transform: `scale(${up ? 1.05 : 1.025})`, offset: 0.4 },
        { transform: 'scale(1)' },
      ],
    },
    { duration: up ? DURATION.grand : DURATION.moment, easing: up ? EASE.snap : 'ease-in-out' },
  )
}

/** How far the top of a panel comes in from the side. */
const TURN_PX = 8

/**
 * A panel was switched to: the parts at its top come in from the side its tab is on. Never the
 * whole tall panel, and nothing further down: that is simply there.
 */
export function turnIn(panels: Element | null, side: 'left' | 'right' | undefined) {
  if (!panels || !side || motionNow() === 'off') return
  const from = side === 'right' ? TURN_PX : -TURN_PX
  for (const part of panels.querySelectorAll(`.${PANEL_PART}`))
    play(part, {
      full: [
        { opacity: 0, transform: `translateX(${from}px)` },
        { opacity: 1, transform: 'translateX(0)' },
      ],
      calm: [{ opacity: 0 }, { opacity: 1 }],
    })
}

/**
 * Something lands on the sheet: the banner that says you are dying, a new condition. `heavy`
 * comes down with weight and seats itself.
 */
export function land(element: Element | null | undefined, heavy = false) {
  play(
    element,
    {
      full: heavy
        ? [
            { opacity: 0, transform: 'translateY(-18px) scale(1.07)' },
            { opacity: 1, transform: 'translateY(0) scale(1)' },
          ]
        : [
            { opacity: 0, transform: 'translateY(-8px)' },
            { opacity: 1, transform: 'translateY(0)' },
          ],
      calm: [{ opacity: 0 }, { opacity: 1 }],
    },
    { duration: heavy ? DURATION.moment : DURATION.settle, easing: EASE.thunk },
  )
}

/** A death save is stamped onto its pip; a failure comes down harder. */
export function stamp(pip: Element | null | undefined, heavy: boolean) {
  play(
    pip,
    {
      full: [
        { opacity: 0, transform: `scale(${heavy ? 2.8 : 1.9})` },
        { opacity: 1, transform: 'scale(1)' },
      ],
      calm: [{ opacity: 0.2 }, { opacity: 1 }],
    },
    { duration: heavy ? DURATION.settle : DURATION.swift, easing: EASE.thunk },
  )
}

/** You are up again: your portrait comes back with its colour. */
export function relight(portrait: Element | null | undefined) {
  play(
    portrait,
    {
      full: [
        { opacity: 0.3, transform: 'scale(1.35)' },
        { opacity: 1, transform: 'scale(1)' },
      ],
      calm: [{ opacity: 0.2 }, { opacity: 1 }],
    },
    { duration: DURATION.moment, easing: EASE.snap },
  )
}

/** Your last change was taken back: the arrow of the history button turns back once. */
export function turnBack(icon: Element | null | undefined) {
  play(
    icon,
    {
      full: [{ transform: 'rotate(0deg)' }, { transform: 'rotate(-360deg)' }],
      calm: [{ opacity: 0.3 }, { opacity: 1 }],
    },
    { duration: DURATION.moment, easing: EASE.snap },
  )
}

/** A token you are given flips onto the sheet like a coin. */
export function flip(icon: Element | null | undefined) {
  play(
    icon,
    {
      full: [
        { transform: 'rotateY(-180deg) scale(1.35)' },
        { transform: 'rotateY(0deg) scale(1)' },
      ],
      calm: [{ opacity: 0.3 }, { opacity: 1 }],
    },
    { duration: DURATION.settle, easing: EASE.thunk },
  )
}

/** Where an element's middle is on the screen. */
function middle(element: Element) {
  const box = element.getBoundingClientRect()
  return { x: box.left + box.width / 2, y: box.top + box.height / 2 }
}

/** Heroic Inspiration: the star seats itself and throws four rays. */
export function inspire(star: Element | null | undefined) {
  if (!star) return
  pop(star, 1.6)
  if (motionNow() !== 'full') return
  afterPaint(() => {
    if (!star.isConnected) return
    throwMotes(
      middle(star),
      getComputedStyle(star).color,
      300,
      [0, 1, 2, 3].map((index): Mote => {
        const { x, y } = around(index, 4, -45)
        return {
          size: [10, 3],
          radius: '2px',
          frames: [
            {
              opacity: 1,
              transform: `translate(${x * 12}px, ${y * 12}px) rotate(${index * 90 - 45}deg)`,
            },
            {
              opacity: 0,
              transform: `translate(${x * 28}px, ${y * 28}px) rotate(${index * 90 - 45}deg) scaleX(0.3)`,
            },
          ],
        }
      }),
    )
  })
}

/** The colour of concentration, for what flies from it. */
const CONCENTRATION = 'var(--sheet-conc)'

/**
 * Concentration ended, from where its mark stands now. Lost (a failed save, 0 HP, another spell
 * took its place) the ring flies apart; let go on purpose it only opens and fades.
 */
export function endFocus(mark: Element | null | undefined, lost: boolean) {
  if (!mark) return
  if (motionNow() !== 'full') {
    play(mark, { full: [], calm: [{ opacity: 0.2 }, { opacity: 1 }] })
    return
  }
  afterPaint(() => {
    if (!mark.isConnected) return
    throwMotes(
      middle(mark),
      CONCENTRATION,
      lost ? 340 : 300,
      lost
        ? Array.from({ length: 6 }, (_, index): Mote => {
            const { x, y } = around(index, 6, 30)
            const turn = index * 60 + 120
            return {
              size: [9, 2.5],
              radius: '2px',
              frames: [
                {
                  opacity: 1,
                  transform: `translate(${x * 13}px, ${y * 13}px) rotate(${turn}deg)`,
                },
                {
                  opacity: 0,
                  transform: `translate(${x * 34}px, ${y * 34}px) rotate(${turn + 80}deg) scaleX(0.4)`,
                },
              ],
            }
          })
        : [
            {
              size: [26, 26],
              ring: 2,
              frames: [
                { opacity: 0.9, transform: 'scale(1)' },
                { opacity: 0, transform: 'scale(1.9)' },
              ],
            },
          ],
    )
  })
}

/**
 * How long a long rest's moment takes. It starts a frame or two after the tap that ends the
 * rest, so this is what lets its last frame land about `DURATION.grand` after that tap.
 */
const LONG_REST_MS = 480

/**
 * A rest is done. Your portrait seats itself again after a short one, and swells after a long one
 * while one band of light crosses the sheet. The hit points fill by themselves.
 */
export function restMoment(rest: 'short' | 'long') {
  const portrait = document.querySelector('[data-life]')
  if (rest === 'short') {
    pop(portrait, 1.15, EASE.snap)
    return
  }
  play(
    portrait,
    {
      full: [
        { transform: 'scale(1)' },
        { transform: 'scale(1.18)', offset: 0.45 },
        { transform: 'scale(1)' },
      ],
      calm: [{ opacity: 0.2 }, { opacity: 1 }],
    },
    { duration: LONG_REST_MS, easing: EASE.snap },
  )
  if (motionNow() !== 'full') return
  afterPaint(() => {
    const band = document.createElement('i')
    band.className = 'sheet-band'
    sparkLayer().append(band)
    if (typeof band.animate !== 'function') {
      band.remove()
      return
    }
    const done = () => band.remove()
    const animation = band.animate(
      [
        { opacity: 0, transform: 'translateX(-100%) skewX(-14deg)' },
        { opacity: 1, offset: 0.3 },
        { opacity: 1, offset: 0.7 },
        { opacity: 0, transform: 'translateX(250%) skewX(-14deg)' },
      ],
      { duration: LONG_REST_MS, easing: 'cubic-bezier(0.45, 0, 0.55, 1)' },
    )
    animation.addEventListener('finish', done)
    animation.addEventListener('cancel', done)
  })
}
