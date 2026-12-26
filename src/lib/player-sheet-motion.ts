/**
 * How much the player sheet moves. The player picks in Settings; until they do, the sheet follows
 * what their phone asks for.
 */
export const ANIMATIONS = [
  {
    key: 'phone',
    label: 'Follow your phone',
    description: 'Moves as your phone’s Reduce Motion setting asks.',
  },
  {
    key: 'full',
    label: 'Full',
    description: 'Everything moves, whatever your phone is set to.',
  },
  {
    key: 'off',
    label: 'Off',
    description: 'Nothing moves. Changes show at once.',
  },
] as const

export type Animations = (typeof ANIMATIONS)[number]['key']

/**
 * What the sheet does with motion: `full` moves things, `calm` only fades and changes colour, and
 * `off` shows every change at once.
 */
export type MotionMode = 'full' | 'calm' | 'off'

/** The mode a setting gives on a phone that does or doesn't ask for reduced motion. */
export function motionMode(setting: Animations, phoneReduces: boolean): MotionMode {
  if (setting === 'phone') return phoneReduces ? 'calm' : 'full'
  return setting
}

/** The setting in something untrusted (the browser's storage): anything unknown follows the phone. */
export const readAnimations = (raw: unknown): Animations =>
  ANIMATIONS.find((choice) => choice.key === raw)?.key ?? 'phone'

/** What "Follow your phone" does right now, said under the choice. */
export const phoneSays = (phoneReduces: boolean) =>
  phoneReduces
    ? 'Your phone asks for less motion, so the sheet fades instead of moving.'
    : 'Your phone allows motion, so everything moves.'

/**
 * How long things take, in milliseconds. A press answers at once and lets go in `press`; a count
 * ticks; a panel is `swift`; something that seats itself `settles`; a cast is a `moment`; only
 * dropping to 0 HP or a long rest may be `grand`. The sheet's stylesheet has the same numbers as
 * `--m-*`.
 */
export const DURATION = {
  press: 140,
  tick: 120,
  swift: 180,
  settle: 240,
  moment: 420,
  grand: 600,
} as const

/**
 * How things move. `snap` is for what arrives, `thunk` seats with a little overshoot, and `out`
 * lets something leave or fade.
 */
export const EASE = {
  snap: 'cubic-bezier(0.2, 0.8, 0.2, 1)',
  thunk: 'cubic-bezier(0.3, 1.5, 0.5, 1)',
  out: 'cubic-bezier(0.4, 0, 1, 1)',
} as const

/**
 * How far a cast throws its spark, by the level of what was spent: a cantrip is the smallest and
 * a high slot the largest, without ever covering the row next to it.
 */
export const castScale = (level: number) => Math.min(1.6, 0.85 + 0.15 * Math.max(0, level))

/**
 * How long a cast's spark takes, next to its own length: a little longer for a higher slot, and
 * capped sooner than its size, so the biggest cast still ends within `DURATION.grand`.
 */
export const castPace = (level: number) => Math.min(1.25, castScale(level))
