/**
 * The player's own preferences for the player sheet at `/play`: how the sheet works for them, not
 * what is on it. Remembered per device.
 */
import { readAnimations, type Animations } from './player-sheet-motion'

/** The ways to change hit points. The first is what a player gets until they pick another. */
export const HP_CONTROLS = [
  {
    key: 'sheet',
    label: 'Keypad at your thumb',
    description: 'Tap your HP and the keypad slides up from the bottom of the screen.',
  },
  {
    key: 'inline',
    label: 'Keypad under your HP',
    description: 'Tap your HP and the keypad opens right under it, at the top of the sheet.',
  },
  {
    key: 'dock',
    label: 'HP dock above the tabs',
    description:
      'Your HP stays above the tabs with Damage, Heal and Temp buttons. You say what it is first, then type the number.',
  },
] as const

export type HpControl = (typeof HP_CONTROLS)[number]['key']

export type PlaySettings = {
  /** How you change your hit points. */
  hpControl: HpControl
  /** Whether the sheet explains itself. */
  help: boolean
  /** Whether the screen stays on while the sheet is showing. */
  awake: boolean
  /** Whether the spell slots stay in view while you scroll the Combat panel. */
  stickySlots: boolean
  /** Whether your death saves' results show while you are dying. Hidden, they are still counted. */
  showDeathSaves: boolean
  /** How much the sheet moves: as the phone asks, always, or never. */
  animations: Animations
}

export const DEFAULT_SETTINGS: PlaySettings = {
  hpControl: HP_CONTROLS[0].key,
  help: true,
  awake: true,
  stickySlots: true,
  showDeathSaves: true,
  animations: 'phone',
}

/** The settings in something untrusted (the browser's storage): anything unknown is the default. */
export function readSettings(raw: unknown): PlaySettings {
  const record = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {}
  const hpControl = HP_CONTROLS.find((control) => control.key === record.hpControl)?.key
  return {
    hpControl: hpControl ?? DEFAULT_SETTINGS.hpControl,
    help: record.help !== false,
    awake: record.awake !== false,
    stickySlots: record.stickySlots !== false,
    showDeathSaves: record.showDeathSaves !== false,
    animations: readAnimations(record.animations),
  }
}

/** The pinned actions in something untrusted (the browser's storage), by character. */
export function readPins(raw: unknown): Record<string, readonly string[]> {
  if (!raw || typeof raw !== 'object') return {}
  return Object.fromEntries(
    Object.entries(raw).flatMap(([pc, ids]) =>
      Array.isArray(ids) ? [[pc, ids.filter((id): id is string => typeof id === 'string')]] : [],
    ),
  )
}

/** Pin something, or take its pin away. */
export const togglePin = (pins: readonly string[], id: string): string[] =>
  pins.includes(id) ? pins.filter((pin) => pin !== id) : [...pins, id]
