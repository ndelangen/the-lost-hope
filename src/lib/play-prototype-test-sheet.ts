import pcs from '#/data/pcs/_index'
import type { PcSpell } from '#/definitions/stat-block'

import { spells } from './library-spells'
import { playablePc } from './pc-build'
import type { PlayState } from './play-prototype'
import { PLAY_SAMPLES } from './play-prototype-samples'
import { buildSheet, lastingEffects, startingState, type Sheet } from './play-prototype-sheet'

/**
 * FOR TESTS ONLY, not canon: Devan's build lists only Divine Smite and Find Steed until the D&D
 * Beyond import fills his spell list, so the prototype's casting, grouping and reminders are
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

/** Devan's prototype sheet with the test spells known. */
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
    sample: PLAY_SAMPLES.devan!,
    spells,
    lasting: lastingEffects(pc.slug),
  })
}

/** Rested, with the test spells prepared. */
export function testPaladinStart(sheet: Sheet): PlayState {
  return { ...startingState(sheet), prepared: [...TEST_PREPARED] }
}
