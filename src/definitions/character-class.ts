import { z } from 'zod'

/** The character classes a PC can take levels in: the 2024 Player’s Handbook’s, and the Artificer. */
export const CLASS_KEYS = [
  'artificer',
  'barbarian',
  'bard',
  'cleric',
  'druid',
  'fighter',
  'monk',
  'paladin',
  'ranger',
  'rogue',
  'sorcerer',
  'warlock',
  'wizard',
] as const

export type ClassKey = (typeof CLASS_KEYS)[number]

export const ClassKey = z.enum(CLASS_KEYS)

export const CLASS_NAMES: Record<ClassKey, string> = {
  artificer: 'Artificer',
  barbarian: 'Barbarian',
  bard: 'Bard',
  cleric: 'Cleric',
  druid: 'Druid',
  fighter: 'Fighter',
  monk: 'Monk',
  paladin: 'Paladin',
  ranger: 'Ranger',
  rogue: 'Rogue',
  sorcerer: 'Sorcerer',
  warlock: 'Warlock',
  wizard: 'Wizard',
}

/** What armour training covers, by the armour kinds the equipment chapter prints. */
export const ARMOR_KINDS = ['light', 'medium', 'heavy', 'shield'] as const

/** Training with every weapon of a kind, as the equipment chapter sorts them. */
export const WEAPON_KINDS = ['simple', 'martial'] as const
