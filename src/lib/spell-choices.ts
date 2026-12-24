import { CLASS_NAMES } from '#/definitions/character-class'
import type { Spell } from '#/definitions/library'
import type { PcSpell } from '#/definitions/stat-block'

import type { ClassPreparation } from './pc-build'

/** The books a 2024 class list is read from. Older printings and other publishers stay out. */
const BOOKS_2024: ReadonlySet<string> = new Set(['srd_5_2_1', 'player_s_handbook_2024'])

/**
 * The artificer's spells, by level, from Eberron: Forge of the Artificer. The library's books
 * predate the class, so their spells don't name it.
 */
const ARTIFICER_SPELLS: Readonly<Record<number, readonly string[]>> = {
  1: [
    'alarm',
    'cure_wounds',
    'detect_magic',
    'disguise_self',
    'expeditious_retreat',
    'faerie_fire',
    'false_life',
    'feather_fall',
    'grease',
    'identify',
    'jump',
    'longstrider',
    'purify_food_and_drink',
    'sanctuary',
  ],
}

/** Every spell on a class's 2024 list from 1st level up to `maxLevel`. */
function classList(
  { class: key, maxLevel }: Pick<ClassPreparation, 'class' | 'maxLevel'>,
  spells: Readonly<Record<string, Spell>>,
): string[] {
  if (key === 'artificer')
    return Array.from({ length: maxLevel }, (_, index) => {
      const list = ARTIFICER_SPELLS[index + 1]
      if (!list) throw new Error(`The artificer list has no spells of level ${index + 1} yet`)
      return list
    }).flat()
  // Fighters and rogues cast from the wizard's list.
  const list = CLASS_NAMES[key === 'fighter' || key === 'rogue' ? 'wizard' : key]
  return Object.entries(spells).flatMap(([spellKey, spell]) =>
    BOOKS_2024.has(spell.publication.key) &&
    spell.level >= 1 &&
    spell.level <= maxLevel &&
    spell.classes.includes(list)
      ? [spellKey]
      : [],
  )
}

/**
 * What one class may choose to prepare: its whole list up to the level it can cast, and what the
 * build names for it from elsewhere. A wizard chooses from their spellbook, which is the build's.
 * What is always prepared is no choice, and a spell the build gives to another class stays there.
 */
export function spellChoices(
  preparation: ClassPreparation,
  build: readonly PcSpell[],
  spells: Readonly<Record<string, Spell>>,
): string[] {
  const own = build.flatMap(({ spell, class: key, alwaysPrepared }) =>
    key === preparation.class && !alwaysPrepared && spells[spell.key]?.level !== 0
      ? [spell.key]
      : [],
  )
  if (preparation.class === 'wizard') return own
  const taken = new Set(build.map(({ spell }) => spell.key))
  return [...own, ...classList(preparation, spells).filter((key) => !taken.has(key))]
}
