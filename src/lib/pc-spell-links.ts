import type { EntityRef } from '#/definitions/kind'

import type { AnyStatBlock } from './stat-block'

/**
 * How a PC's library spells meet their stat block: the spell each ability writes out, by ability
 * key, and the spells no ability writes out. A creature's stat block has none.
 */
export function pcSpellLinks(stats: AnyStatBlock | undefined): {
  byAbility: Readonly<Record<string, EntityRef<'spell'>>>
  unwritten: readonly EntityRef<'spell'>[]
} {
  const spells = stats && 'spells' in stats ? (stats.spells ?? []) : []
  return {
    byAbility: Object.fromEntries(
      spells.flatMap(({ spell, ability }) => (ability ? [[ability, spell]] : [])),
    ),
    unwritten: spells.filter(({ ability }) => !ability).map(({ spell }) => spell),
  }
}
