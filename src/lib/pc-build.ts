import { equipmentNames } from '#/data/generated/equipment-names'
import { CLASS_NAMES, type ClassKey } from '#/definitions/character-class'
import type { PC, PcClass } from '#/definitions/pc'
import type { PcStatBlock, Proficiencies } from '#/definitions/stat-block'

import type { AbilityId } from './rules'
import type { PlayablePcStats } from './stat-block'

/**
 * What a PC's class levels give them, from the 2024 class tables: the character level, Hit Point
 * Dice, spell slots, Pact Magic slots and how many spells they prepare. The data stores the class
 * levels only; every number here is derived.
 */

type Pc = Pick<PC, 'classes' | 'level'>

/** The hit die of each class. */
const HIT_DIE: Record<ClassKey, number> = {
  artificer: 8,
  barbarian: 12,
  bard: 8,
  cleric: 8,
  druid: 8,
  fighter: 10,
  monk: 8,
  paladin: 10,
  ranger: 10,
  rogue: 8,
  sorcerer: 6,
  warlock: 8,
  wizard: 6,
}

/** The ability each class casts with. Fighters and rogues cast only with a spellcasting subclass. */
const CASTING_ABILITY: Partial<Record<ClassKey, AbilityId>> = {
  artificer: 'int',
  bard: 'cha',
  cleric: 'wis',
  druid: 'wis',
  fighter: 'int',
  paladin: 'cha',
  ranger: 'wis',
  rogue: 'int',
  sorcerer: 'cha',
  warlock: 'cha',
  wizard: 'int',
}

/** The subclass that makes a fighter or rogue a spellcaster. */
const CASTING_SUBCLASS: Partial<Record<ClassKey, string>> = {
  fighter: 'Eldritch Knight',
  rogue: 'Arcane Trickster',
}

/**
 * How much of a class's level counts toward spell slots. Half casters round up and a fighter's or
 * rogue's third rounds down when multiclassing; alone, each uses its own table.
 */
type Caster = 'full' | 'half' | 'third'

const CASTER: Partial<Record<ClassKey, Caster>> = {
  artificer: 'half',
  bard: 'full',
  cleric: 'full',
  druid: 'full',
  fighter: 'third',
  paladin: 'half',
  ranger: 'half',
  rogue: 'third',
  sorcerer: 'full',
  wizard: 'full',
}

/** Spell slots of a full caster by caster level, 1st-level slots first. */
const FULL_CASTER_SLOTS: readonly (readonly number[])[] = [
  [2],
  [3],
  [4, 2],
  [4, 3],
  [4, 3, 2],
  [4, 3, 3],
  [4, 3, 3, 1],
  [4, 3, 3, 2],
  [4, 3, 3, 3, 1],
  [4, 3, 3, 3, 2],
  [4, 3, 3, 3, 2, 1],
  [4, 3, 3, 3, 2, 1],
  [4, 3, 3, 3, 2, 1, 1],
  [4, 3, 3, 3, 2, 1, 1],
  [4, 3, 3, 3, 2, 1, 1, 1],
  [4, 3, 3, 3, 2, 1, 1, 1],
  [4, 3, 3, 3, 2, 1, 1, 1, 1],
  [4, 3, 3, 3, 3, 1, 1, 1, 1],
  [4, 3, 3, 3, 3, 2, 1, 1, 1],
  [4, 3, 3, 3, 3, 2, 2, 1, 1],
]

const FULL_PREPARED = [4, 5, 6, 7, 9, 10, 11, 12, 14, 15, 16, 16, 17, 17, 18, 18, 19, 20, 21, 22]
const HALF_PREPARED = [2, 3, 4, 5, 6, 6, 7, 7, 9, 9, 10, 10, 11, 11, 12, 12, 14, 14, 15, 15]
/** From 3rd level, when the subclass comes. */
const THIRD_PREPARED = [0, 0, 3, 4, 4, 4, 5, 6, 6, 7, 8, 8, 9, 10, 10, 11, 11, 11, 12, 13]

/** Spells each class prepares at each class level (cantrips not counted). */
const PREPARED: Partial<Record<ClassKey, readonly number[]>> = {
  artificer: HALF_PREPARED,
  bard: FULL_PREPARED,
  cleric: FULL_PREPARED,
  druid: FULL_PREPARED,
  fighter: THIRD_PREPARED,
  paladin: HALF_PREPARED,
  ranger: HALF_PREPARED,
  rogue: THIRD_PREPARED,
  sorcerer: [2, 4, 6, 7, 9, 10, 11, 12, 14, 15, 16, 16, 17, 17, 18, 18, 19, 20, 21, 22],
  warlock: [2, 3, 4, 5, 6, 7, 8, 9, 10, 10, 11, 11, 12, 12, 13, 13, 14, 14, 15, 15],
  wizard: [4, 5, 6, 7, 9, 10, 11, 12, 14, 15, 16, 16, 17, 18, 19, 21, 22, 23, 24, 25],
}

/** Whether this class, with its subclass, casts spells from spell slots. */
function casterOf(entry: PcClass): Caster | undefined {
  const subclass = CASTING_SUBCLASS[entry.class]
  if (subclass && entry.subclass !== subclass) return undefined
  return CASTER[entry.class]
}

/** The character level: the sum of the class levels, or `level` while the split is unknown. */
export function pcLevel(pc: Pc): number | undefined {
  const classes = pc.classes ?? []
  if (classes.length > 0 && classes.every((entry) => entry.level))
    return classes.reduce((sum, entry) => sum + entry.level!, 0)
  return pc.level
}

/** The PC's level in one class, when known. */
export function classLevel(pc: Pc, key: ClassKey): number | undefined {
  return pc.classes?.find((entry) => entry.class === key)?.level
}

/** The ability a class casts with. */
export function castingAbilityOfClass(key: ClassKey): AbilityId | undefined {
  return CASTING_ABILITY[key]
}

/** Hit Point Dice, one entry per die size: `['3d8', '2d6']`. Unknown while a class level is. */
export function hitDiceOf(pc: Pc): string[] | undefined {
  const classes = pc.classes ?? []
  if (classes.length === 0 || classes.some((entry) => !entry.level)) return undefined
  const byDie = new Map<number, number>()
  for (const entry of classes) {
    const die = HIT_DIE[entry.class]
    byDie.set(die, (byDie.get(die) ?? 0) + entry.level!)
  }
  return [...byDie].map(([die, count]) => `${count}d${die}`)
}

/**
 * Spell slots by level, 1st first. One spellcasting class uses its own table (a half caster's
 * level halved and a third caster's level thirded, both rounded up); several add up full levels,
 * half levels rounded up and third levels rounded down. Warlock levels give Pact Magic instead.
 */
export function spellSlotsOf(pc: Pc): number[] | undefined {
  const casters = (pc.classes ?? []).flatMap((entry) => {
    const caster = casterOf(entry)
    return caster ? [{ caster, level: entry.level }] : []
  })
  if (casters.length === 0) return undefined
  let casterLevel: number | undefined
  if (casters.every((entry) => entry.level)) {
    if (casters.length === 1) {
      const { caster, level } = casters[0]!
      casterLevel = Math.ceil(level! / (caster === 'full' ? 1 : caster === 'half' ? 2 : 3))
    } else
      casterLevel = casters.reduce(
        (sum, { caster, level }) =>
          sum +
          (caster === 'full'
            ? level!
            : caster === 'half'
              ? Math.ceil(level! / 2)
              : Math.floor(level! / 3)),
        0,
      )
  } else if (
    // A multiclass of full casters only, split unknown: every level counts.
    casters.length === (pc.classes ?? []).length &&
    casters.every(({ caster }) => caster === 'full')
  )
    casterLevel = pcLevel(pc)
  if (!casterLevel) return undefined
  return [...FULL_CASTER_SLOTS[Math.min(casterLevel, 20) - 1]!]
}

/** Pact Magic slots from warlock levels: all of one level, back on a short rest. */
export function pactSlotsOf(pc: Pc): { level: number; count: number } | undefined {
  const level = classLevel(pc, 'warlock')
  if (!level) return undefined
  return {
    level: Math.min(5, Math.ceil(level / 2)),
    count: level >= 17 ? 4 : level >= 11 ? 3 : level >= 2 ? 2 : 1,
  }
}

/** When a class changes its prepared spells, and how many at a time. */
export type PrepareChange = { when: 'long rest' | 'level'; count: 'any' | 'one' }

const PREPARE_CHANGE: Partial<Record<ClassKey, PrepareChange>> = {
  artificer: { when: 'long rest', count: 'any' },
  bard: { when: 'level', count: 'one' },
  cleric: { when: 'long rest', count: 'any' },
  druid: { when: 'long rest', count: 'any' },
  fighter: { when: 'level', count: 'one' },
  paladin: { when: 'long rest', count: 'one' },
  ranger: { when: 'long rest', count: 'one' },
  rogue: { when: 'level', count: 'one' },
  sorcerer: { when: 'level', count: 'one' },
  warlock: { when: 'level', count: 'one' },
  wizard: { when: 'long rest', count: 'any' },
}

/** One class's prepared spells: how many, up to which level, and when they change. */
export type ClassPreparation = {
  class: ClassKey
  limit: number
  maxLevel: number
  change: PrepareChange
}

/**
 * How each of the PC's classes prepares spells, by its own level: a multiclass character prepares
 * for each class as if it were their only one. Unknown while a class level is.
 */
export function preparationsOf(pc: Pc): ClassPreparation[] | undefined {
  const casters = (pc.classes ?? []).filter((entry) => casterOf(entry) || entry.class === 'warlock')
  if (casters.length === 0 || casters.some((entry) => !entry.level)) return undefined
  return casters.map((entry) => {
    const alone = { classes: [entry] }
    return {
      class: entry.class,
      limit: PREPARED[entry.class]?.[entry.level! - 1] ?? 0,
      maxLevel: pactSlotsOf(alone)?.level ?? spellSlotsOf(alone)?.length ?? 0,
      change: PREPARE_CHANGE[entry.class]!,
    }
  })
}

/** The classes in one line: `Paladin 5`, `Artificer 3 / Wizard 2`, or `Bard / Sorcerer 5`. */
export function classLine(pc: Pc): string {
  const classes = pc.classes ?? []
  const level = pcLevel(pc)
  if (classes.length > 1 && classes.every((entry) => entry.level))
    return classes.map((entry) => `${CLASS_NAMES[entry.class]} ${entry.level}`).join(' / ')
  const names = classes.map((entry) => CLASS_NAMES[entry.class]).join(' / ')
  return [names, level].filter(Boolean).join(' ')
}

/** The class names alone: `Artificer / Wizard`. */
export function classNames(pc: Pick<PC, 'classes'>): string {
  return (pc.classes ?? []).map((entry) => CLASS_NAMES[entry.class]).join(' / ')
}

/** The subclasses taken, in class order. */
export function subclassesOf(pc: Pick<PC, 'classes'>): string[] {
  return (pc.classes ?? []).flatMap((entry) => (entry.subclass ? [entry.subclass] : []))
}

/**
 * A PC's stat block as the encounter and the player sheet run it: with the character level for its
 * proficiency bonus, and the Hit Point Dice and slots its classes give. None without a level.
 */
export function playablePc(pc: Pc & { stats?: PcStatBlock }): PlayablePcStats | undefined {
  const level = pcLevel(pc)
  if (!pc.stats || !level) return undefined
  const hitDice = hitDiceOf(pc)
  const spellSlots = spellSlotsOf(pc)
  const pactSlots = pactSlotsOf(pc)
  return {
    ...pc.stats,
    level,
    ...(hitDice ? { hitDice } : {}),
    ...(spellSlots ? { spellSlots } : {}),
    ...(pactSlots ? { pactSlots } : {}),
  }
}

const ARMOR_LABELS = { light: 'light', medium: 'medium', heavy: 'heavy', shield: 'shields' }

const listed = (items: readonly string[]) =>
  items.length < 2 ? (items[0] ?? '') : `${items.slice(0, -1).join(', ')} and ${items.at(-1)}`

const capitalized = (text: string) => text.charAt(0).toUpperCase() + text.slice(1)

/** Armour, weapon, tool and vehicle training as lines a sheet shows: `Armour: Light armour, shields`. */
export function proficiencyLines(
  proficiencies: Proficiencies | undefined,
): { label: string; value: string }[] {
  if (!proficiencies) return []
  const { armor, weapons, tools, vehicles } = proficiencies
  const nameOf = (key: string) => equipmentNames[key] ?? key
  const armour = (armor ?? []).filter((kind) => kind !== 'shield').map((kind) => ARMOR_LABELS[kind])
  const lines = [
    {
      label: 'Armour',
      value: [
        ...(armour.length ? [`${listed(armour)} armour`] : []),
        ...(armor?.includes('shield') ? ['shields'] : []),
      ].join(', '),
    },
    {
      label: 'Weapons',
      value: (weapons ?? [])
        .map((weapon) => (typeof weapon === 'string' ? `${weapon} weapons` : nameOf(weapon.key)))
        .join(', '),
    },
    { label: 'Tools', value: (tools ?? []).map((tool) => nameOf(tool.key)).join(', ') },
    { label: 'Vehicles', value: (vehicles ?? []).map((kind) => `${kind} vehicles`).join(', ') },
  ]
  return lines
    .filter((line) => line.value)
    .map((line) => ({ ...line, value: capitalized(line.value) }))
}
