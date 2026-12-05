import type { BagEntry, Coin, PlayEffect } from './play-prototype'
import type { ActionGroup } from './play-prototype-actions'

/**
 * SAMPLE DATA for the player sheet prototype at `/play`. Everything in this file is invented or
 * typed in by hand because the campaign data does not hold it yet. Nothing here is canon. All
 * other numbers and text on the sheet come from the campaign data and the library.
 */
export type PlaySample = {
  /** SAMPLE: the PC's data has no spell list. Library spell keys. */
  knownSpells: readonly string[]
  /** SAMPLE: which of them start prepared. */
  preparedSpells: readonly string[]
  /** SAMPLE: how many spells the class prepares at this level; the data has no field for it. */
  preparedLimit: number
  /**
   * Spells that are always prepared, with their free casts per long rest. Taken by hand from the
   * PC's ability text ("One smite a day is free"), which the data only holds as prose.
   */
  alwaysPrepared: Readonly<Record<string, { freeCasts: number }>>
  /**
   * Which of damage, healing or utility a spell is, where its text alone reads wrong. By hand:
   * the library has no such field.
   */
  spellGroups: Readonly<Record<string, ActionGroup>>
  /** How long a used ability stays on you, by ability key. By hand from the ability's text. */
  lingering: Readonly<Record<string, string>>
  /** Spells and abilities that belong outside a fight, beside the ones the sheet works out. */
  outOfCombat: readonly string[]
  /** SAMPLE: used when the PC's data lists no languages. */
  languages: readonly string[]
  /** SAMPLE: the PC's data has no tool, armour or weapon training. */
  proficiencies: readonly { label: string; value: string }[]
  /**
   * The creature a spell puts at the PC's side. The stat block is the library's; which form the
   * player picked is a SAMPLE.
   */
  companion?: {
    spell: string
    name: string
    publication: string
    monster: string
    option: string
  }
  /** SAMPLE: the PC's data has no inventory. Catalogue ids. */
  bag: readonly BagEntry[]
  /** SAMPLE: the PC's data has no coins. */
  coins: Record<Coin, number>
  /** SAMPLE: stand-ins for effects the DM's tracker would send once the sheet is synced. */
  effects: readonly Omit<PlayEffect, 'id'>[]
}

/** By PC registry key. Only PCs listed here can be played in the prototype. */
export const PLAY_SAMPLES: Readonly<Record<string, PlaySample>> = {
  devan: {
    knownSpells: [
      'bless',
      'cure_wounds',
      'shield_of_faith',
      'command',
      'detect_magic',
      'divine_favor',
      'heroism',
      'protection_from_evil_and_good',
      'searing_smite',
      'aid',
      'lesser_restoration',
      'magic_weapon',
      'shining_smite',
    ],
    preparedSpells: [
      'bless',
      'cure_wounds',
      'shield_of_faith',
      'detect_magic',
      'aid',
      'lesser_restoration',
    ],
    preparedLimit: 6,
    alwaysPrepared: { divine_smite: { freeCasts: 1 }, find_steed: { freeCasts: 1 } },
    spellGroups: { aid: 'healing', lesser_restoration: 'healing' },
    lingering: { 'divine-sense': '10 minutes' },
    outOfCombat: ['find_steed', 'divine-sense'],
    languages: ['Common', 'Orc'],
    proficiencies: [
      { label: 'Armour', value: 'All armour, shields' },
      { label: 'Weapons', value: 'Simple and martial weapons' },
      { label: 'Tools', value: 'Calligrapher’s supplies' },
    ],
    companion: {
      spell: 'find_steed',
      name: 'Your steed',
      publication: 'player_s_handbook_2024',
      monster: 'otherworldly_steed',
      option: 'celestial',
    },
    bag: [
      { item: 'campaign:steve_mace_of_returning', count: 1, attuned: true },
      { item: 'campaign:devan_s_plate_armour', count: 1 },
      { item: 'equipment:shield', count: 1 },
      { item: 'equipment:warhammer', count: 1 },
      { item: 'equipment:longsword', count: 1 },
      { item: 'equipment:javelin', count: 7 },
      { item: 'equipment:holy_symbol', count: 1 },
      { item: 'magic:potion_of_greater_healing', count: 2 },
      { item: 'equipment:rations', count: 5 },
    ],
    coins: { pp: 0, gp: 40, sp: 12, cp: 0 },
    effects: [
      {
        name: 'Poisoned',
        duration: 'until the end of your next turn',
        by: 'dm',
        about: { kind: 'condition', key: 'poisoned' },
      },
      {
        name: 'Bless',
        duration: '1 minute, concentration of Auren',
        by: 'dm',
        about: { kind: 'spell', key: 'bless' },
      },
    ],
  },
}

/** SAMPLE: what the prototype's "fake the DM" buttons do to you. */
export const SAMPLE_DM_EFFECTS: readonly (Omit<PlayEffect, 'id'> & { button: string })[] = [
  {
    button: 'DM poisons you',
    name: 'Poisoned',
    duration: 'until the end of your next turn',
    by: 'dm',
    about: { kind: 'condition', key: 'poisoned' },
  },
  {
    button: 'Auren blesses you',
    name: 'Bless',
    duration: '1 minute, concentration of Auren',
    by: 'dm',
    about: { kind: 'spell', key: 'bless' },
  },
  {
    button: 'DM frightens you',
    name: 'Frightened',
    duration: '1 minute',
    by: 'dm',
    about: { kind: 'condition', key: 'frightened' },
    repeatSave: { moments: ['end-of-turn'], ability: 'wis', dc: 15 },
  },
  {
    button: 'DM makes you laugh',
    name: 'Hideous Laughter',
    duration: '1 minute, concentration of the caster',
    by: 'dm',
    conditions: ['prone', 'incapacitated'],
    text: 'You fall over laughing: Prone and Incapacitated, and you can’t stand up while it lasts.',
    repeatSave: { moments: ['end-of-turn', 'damaged'], ability: 'wis', dc: 14 },
  },
  {
    button: 'DM grapples you',
    name: 'Grappled',
    duration: 'until you escape',
    by: 'dm',
    about: { kind: 'condition', key: 'grappled' },
  },
]
