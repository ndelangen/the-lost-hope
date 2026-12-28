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

/** A character's hit points and temp HP, as far as showing a change in them needs. */
export type Vitals = { hp: number; temp: number }

/**
 * What a change in hit points is, for how the sheet shows it: how far the hit points and the temp
 * HP moved, and how hard it lands. Dropping to 0 is `down` and getting up from 0 is `up`; losing
 * more than a quarter of the maximum at once is `heavy`; everything else is `light`.
 */
export function vitalsChange(before: Vitals, now: Vitals, maxHp: number) {
  const hp = now.hp - before.hp
  const weight =
    hp < 0 && now.hp === 0
      ? 'down'
      : hp > 0 && before.hp === 0
        ? 'up'
        : -hp > maxHp / 4
          ? 'heavy'
          : 'light'
  return { hp, temp: now.temp - before.temp, weight } as const
}

export type VitalsChange = ReturnType<typeof vitalsChange>

/** A change in a count the way the sheet writes it: "+7", and "−12" with a real minus sign. */
export const signedChange = (by: number) => (by < 0 ? `−${-by}` : `+${by}`)

/** Where the new ones stand in a list, next to what it held before. */
export const arrivals = (before: readonly string[], now: readonly string[]): number[] =>
  now.flatMap((id, index) => (before.includes(id) ? [] : [index]))

/**
 * Which way a panel comes in: from the right when its tab is further along the bar than the one
 * showing, from the left when it is before it, and not at all when it is the same tab.
 */
export const turnTo = <Tab>(tabs: readonly Tab[], from: Tab, to: Tab) =>
  from === to ? undefined : tabs.indexOf(to) > tabs.indexOf(from) ? 'right' : 'left'
