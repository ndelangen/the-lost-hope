/**
 * One colour per concept on the player sheet: a filled, outlined control in that colour, and the
 * colour alone for an icon or a word.
 */
export const TONES = {
  /** Damage, and death. */
  hurt: 'border-red-400/55 bg-red-400/10 text-red-700 dark:text-red-400',
  /** Healing, hit points and hit dice. */
  heal: 'border-emerald-400/55 bg-emerald-400/10 text-emerald-700 dark:text-emerald-400',
  /** Temp HP. */
  temp: 'border-sky-400/55 bg-sky-400/10 text-sky-700 dark:text-sky-400',
  /** Utility: everything that neither hurts nor heals. */
  utility: 'border-blue-400/60 bg-blue-400/10 text-blue-700 dark:text-blue-300',
  /** Concentration. */
  conc: 'border-purple-400/55 bg-purple-400/10',
  /** Conditions and effects. */
  cond: 'border-amber-400/55 bg-amber-400/15',
  /** Attunement. */
  attune: 'border-teal-400/60 bg-teal-400/15 text-teal-700 dark:text-teal-400',
} as const

export type Tone = keyof typeof TONES

/**
 * The colour alone, for a word, a number or an icon. On the sheet's paper and its tinted grounds
 * a word needs the dark shade to be read (4.5:1 at least): amber needs one darker still.
 */
export const TONE_TEXT = {
  hurt: 'text-red-700 dark:text-red-400',
  heal: 'text-emerald-700 dark:text-emerald-400',
  temp: 'text-sky-700 dark:text-sky-400',
  utility: 'text-blue-700 dark:text-blue-400',
  conc: 'text-purple-700 dark:text-purple-400',
  cond: 'text-amber-800 dark:text-amber-400',
  attune: 'text-teal-700 dark:text-teal-400',
} as const satisfies Record<Tone, string>
