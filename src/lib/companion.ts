import type { Companion, PC } from '#/definitions/pc'
import type { PrintedStatBlock } from '#/definitions/stat-block'
import type { AbilityId } from '#/lib/rules'

import type { MonsterOwner } from './monster-printing'
import { ownedStats, type OwnedCreature, type Owner } from './owned-creature'
import { ownedCreatureOf } from './owned-creatures'
import { castingAbilityOfClass, classLevel, pcLevel } from './pc-build'
import { modifier, proficiencyForLevel, withOptions } from './stat-block'

/** A companion from the library, whose numbers follow its PC. */
export type LibraryCompanion = Exclude<Companion, { beast: unknown }>

/** The class a library companion comes from: its summoning spell's casting class, or its own. */
function classOf(pc: PC, companion: LibraryCompanion) {
  if (companion.class) return companion.class
  const entry = pc.stats?.spells?.find(({ spell }) => spell.key === companion.spell?.key)
  if (!entry) throw new Error(`${pc.name}'s build has no ${companion.spell?.key}`)
  return entry.class
}

/** The ability a PC casts with for the companion: the class it comes from casts with it. */
export function castingAbilityOf(pc: PC, companion: LibraryCompanion): AbilityId {
  const key = classOf(pc, companion)
  const ability = castingAbilityOfClass(key)
  // A class that never casts has no spell attack to lend: guessing would print wrong numbers.
  if (!ability) throw new Error(`${pc.name}'s ${companion.creature.key}: ${key} casts no spells`)
  return ability
}

/**
 * The numbers a companion borrows from its PC: the level it is kept or summoned at (the class
 * level for a class feature, else the spell's lowest slot), the PC's proficiency bonus, ability
 * modifiers, and spell attack and save DC from the casting ability of the class it comes from.
 * A PC without ability scores cannot keep one: there is nothing true to borrow.
 */
export function companionOwner(
  pc: PC,
  companion: LibraryCompanion,
  creature: OwnedCreature,
): Owner {
  const characterLevel = pcLevel(pc) ?? 1
  const { min, max } = creature.levels
  const level = Math.min(
    max,
    Math.max(
      min,
      creature.follows.by === 'class'
        ? (classLevel(pc, classOf(pc, companion)) ?? characterLevel)
        : min,
    ),
  )
  const stats = pc.stats
  // A companion borrows its PC's real numbers: guessing them would print wrong ones.
  if (!stats) throw new Error(`${pc.name} needs ability scores to keep a ${companion.creature.key}`)
  const scores = stats.scores
  const modifiers = Object.fromEntries(
    Object.entries(scores).map(([ability, score]) => [ability, modifier(score)]),
  ) as Record<AbilityId, number>
  const proficiencyBonus = proficiencyForLevel(characterLevel)
  const casting = castingAbilityOf(pc, companion)
  return {
    level,
    proficiencyBonus,
    spellAttack: proficiencyBonus + modifiers[casting],
    spellSaveDc: 8 + proficiencyBonus + modifiers[casting],
    hitPointMaximum: stats.maxHp,
    modifiers,
  }
}

/**
 * A PC's library companion as the stat block the table runs: worked out from the PC by its own
 * function, if it has one, with its options joined in.
 */
export function companionStats(
  pc: PC,
  companion: LibraryCompanion,
  stats: PrintedStatBlock,
  owned: MonsterOwner | undefined,
) {
  const picked = companion.options ?? []
  const creature = owned && ownedCreatureOf(owned.publication, owned.monster)
  return creature
    ? ownedStats(creature, stats, companionOwner(pc, companion, creature), picked)
    : withOptions(stats, picked)
}
