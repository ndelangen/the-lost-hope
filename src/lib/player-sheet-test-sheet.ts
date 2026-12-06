import pcs from '#/data/pcs/_index'
import type { PcSpell } from '#/definitions/stat-block'

import { spells } from './library-spells'
import { playablePc } from './pc-build'
import { freshState, ON_YOU, type PlayState } from './player-sheet'
import { buildSheet, lastingEffects, type Sheet } from './player-sheet-build'

/**
 * FOR TESTS ONLY, not canon: Devan's build lists only Divine Smite and Find Steed until the D&D
 * Beyond import fills his spell list, so the sheet's casting, grouping and reminders are
 * tested on his sheet with these paladin spells from the library added.
 */
const TEST_SPELLS = [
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
]

/** FOR TESTS ONLY: the spells of `TEST_SPELLS` that start prepared. */
const TEST_PREPARED = [
  'bless',
  'cure_wounds',
  'shield_of_faith',
  'detect_magic',
  'aid',
  'lesser_restoration',
]

/** Devan's sheet with the test spells known. */
export function testPaladinSheet(): Sheet {
  const pc = pcs.devan
  const stats = playablePc(pc)!
  const extra: PcSpell[] = TEST_SPELLS.map((key) => ({
    spell: { ref: 'spell', key },
    class: 'paladin',
  }))
  return buildSheet({
    key: 'devan',
    pc,
    stats: { ...stats, spells: [...(stats.spells ?? []), ...extra] },
    spells,
    lasting: lastingEffects(pc.slug),
  })
}

/**
 * FOR TESTS ONLY: rested, with the test spells prepared, a bag, coins, and two effects from the
 * DM on him.
 */
export function testPaladinStart(sheet: Sheet): PlayState {
  return {
    ...freshState(sheet),
    prepared: [...TEST_PREPARED],
    bag: [
      {
        id: `${ON_YOU}/item:steve_mace_of_returning`,
        item: 'item:steve_mace_of_returning',
        in: ON_YOU,
        count: 1,
        attuned: true,
      },
      { id: `${ON_YOU}/equipment:shield`, item: 'equipment:shield', in: ON_YOU, count: 1 },
      { id: `${ON_YOU}/equipment:javelin`, item: 'equipment:javelin', in: ON_YOU, count: 7 },
      {
        id: `${ON_YOU}/magicItem:potion_of_greater_healing`,
        item: 'magicItem:potion_of_greater_healing',
        in: ON_YOU,
        count: 2,
      },
    ],
    coins: { pp: 0, gp: 40, sp: 12, cp: 0 },
    effects: [
      {
        id: 'poisoned',
        name: 'Poisoned',
        duration: 'until you remove it',
        by: 'dm',
        about: { kind: 'condition', key: 'poisoned' },
      },
      {
        id: 'bless',
        name: 'Bless',
        duration: 'Concentration, up to 1 minute',
        by: 'dm',
        about: { kind: 'spell', key: 'bless' },
      },
    ],
  }
}
