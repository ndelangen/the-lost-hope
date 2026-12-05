import type { z } from 'zod'

import pcRecords from '#/data/pcs/_index'
import type { Spell } from '#/definitions/library'
import type { PC } from '#/definitions/pc'
import type { CreatureAbility } from '#/definitions/stat-block'

import { contentToText, pcStatLine } from './campaign'
import { spells as librarySpells } from './library-spells'
import type { Limited, PlayRules, PlayState, RulesSpell } from './play-prototype'
import { freshState } from './play-prototype'
import { sheetChecks, type SheetCheck } from './play-prototype-checks'
import { PLAY_SAMPLES, type PlaySample } from './play-prototype-samples'
import { ABILITY_KEYS, isRuleRef, rules, type AbilityId } from './rules'
import {
  damageLabel,
  deriveAttack,
  deriveStatBlock,
  formatSpeed,
  signed,
  type DerivedStats,
  type PlayablePcStats,
} from './stat-block'

/**
 * The character behind the player sheet prototype: one PC's stat block read into the lists the
 * sheet shows, with the library's spells and the labelled samples for what the data lacks.
 */

type Ability = z.infer<typeof CreatureAbility>

export type SheetAbility = Pick<Ability, 'key' | 'name' | 'icon' | 'text'> & {
  /** "Bonus action", or how a trait shows up. */
  when: string
}

export type SheetAttack = SheetAbility & { bonus: number; damage: string }

export type SheetSpell = RulesSpell & {
  entry: Spell
  /** The icon of the ability the stat block writes this spell out as, when it does. */
  icon?: string
  /** The first part of the casting time, e.g. "Bonus Action". */
  time: string
  /** What a bigger slot adds, from the spell's own text. */
  higherLevels?: string
}

export type Sheet = PlayRules & {
  key: string
  name: string
  line: string
  avatar?: string
  ac: number
  armor?: string
  block: DerivedStats
  conSave: number
  /** Limited things the player uses on purpose, in sheet order. */
  usable: (SheetAbility & { lingers?: string })[]
  /** Limited traits that happen by themselves. */
  automatic: SheetAbility[]
  healingPools: (SheetAbility & { max: number; curesPoison: boolean })[]
  /** The use that keeps you at 1 HP when you would drop to 0, such as Relentless Endurance. */
  dropToOne?: string
  attacks: SheetAttack[]
  passives: SheetAbility[]
  sheetSpells: Readonly<Record<string, SheetSpell>>
  alwaysPrepared: string[]
  known: string[]
  spellSaveDc?: number
  spellAttack?: number
  scores: { id: AbilityId; label: string; score: number; modifier: number }[]
  saves: { id: AbilityId; label: string; bonus: number; proficient: boolean }[]
  skills: { label: string; bonus: number }[]
  /** Every skill with what you add to the d20, trained or not. */
  checks: SheetCheck[]
  facts: { label: string; value: string }[]
}

const HIGHER_LEVELS = /^Using a Higher-Level Spell Slot\.\s*/

const capitalized = (text: string) => text.charAt(0).toUpperCase() + text.slice(1)

function sheetAbility(ability: Ability): SheetAbility {
  return {
    key: ability.key,
    name: ability.name,
    icon: ability.icon,
    text: ability.text,
    when: ability.timing === 'trait' ? 'happens by itself' : capitalized(ability.timing),
  }
}

function shortRestOf(recharge: string | undefined): Limited['shortRest'] {
  if (recharge === 'Short rest') return 'all'
  return recharge?.includes('one comes back on a short rest') ? 'one' : 'none'
}

/** The key of the limited free cast of an always-prepared spell. */
export const freeCastKey = (spellKey: string) => `free:${spellKey}`

function sheetSpell(
  key: string,
  entry: Spell,
  freeCast: boolean,
  icon: string | undefined,
): SheetSpell {
  const higher = entry.text.map(contentToText).find((paragraph) => HIGHER_LEVELS.test(paragraph))
  return {
    key,
    name: entry.name,
    level: entry.level,
    concentration: entry.duration.startsWith('Concentration'),
    ...(freeCast ? { freeCast: freeCastKey(key) } : {}),
    entry,
    ...(icon ? { icon } : {}),
    time: entry.castingTime.split(',')[0]!,
    ...(higher ? { higherLevels: higher.replace(HIGHER_LEVELS, '') } : {}),
  }
}

/** The ability a PC casts with, read from the save DC its Spellcasting text names. */
function spellcastingAbility(abilities: readonly Ability[]): AbilityId | undefined {
  for (const token of abilities.find((ability) => ability.key === 'spellcasting')?.text ?? [])
    if (typeof token === 'object' && 'dc' in token) return token.dc
  return undefined
}

export function buildSheet(input: {
  key: string
  pc: PC
  stats: PlayablePcStats
  sample: PlaySample
  spells: Readonly<Record<string, Spell>>
}): Sheet {
  const { key, pc, stats, sample, spells } = input
  const block = deriveStatBlock(stats)
  const spellOf = (spellKey: string) => {
    const entry = spells[spellKey]
    if (!entry) throw new Error(`Play prototype: the library has no spell ${spellKey}`)
    return entry
  }
  const alwaysPrepared = Object.keys(sample.alwaysPrepared)
  const sheetSpells = Object.fromEntries(
    [...alwaysPrepared, ...sample.knownSpells].map((spellKey) => [
      spellKey,
      sheetSpell(
        spellKey,
        spellOf(spellKey),
        (sample.alwaysPrepared[spellKey]?.freeCasts ?? 0) > 0,
        stats.abilities.find((ability) => ability.name === spellOf(spellKey).name)?.icon,
      ),
    ]),
  )
  // A spell the stat block also writes out as an ability is shown once, as the spell.
  const spellNames = new Set(Object.values(sheetSpells).map((spell) => spell.name))
  const abilities = stats.abilities.filter((ability) => !spellNames.has(ability.name))
  const limitedAbilities = abilities.filter((ability) => ability.uses)

  const limited: Record<string, Limited> = Object.fromEntries([
    ...limitedAbilities.map((ability) => [
      ability.key,
      {
        key: ability.key,
        name: ability.name,
        max: ability.uses!,
        shortRest: shortRestOf(ability.recharge),
      },
    ]),
    ...alwaysPrepared.flatMap((spellKey) => {
      const max = sample.alwaysPrepared[spellKey]!.freeCasts
      const name = `Free ${sheetSpells[spellKey]!.name}`
      return max > 0
        ? [[freeCastKey(spellKey), { key: freeCastKey(spellKey), name, max, shortRest: 'none' }]]
        : []
    }),
  ])
  const pools = abilities.filter((ability) => ability.pool)
  const [count, die] = (stats.hitDice?.[0] ?? '0d0').split('d').map(Number)
  const casting = spellcastingAbility(stats.abilities)
  const dropToOne = limitedAbilities.find((ability) => ability.key === 'relentless-endurance')

  return {
    key,
    name: pc.name,
    line: pcStatLine(pc),
    avatar: pc.avatar,
    ac: stats.ac,
    armor: stats.armor,
    block,
    conSave: block.saves.con,
    maxHp: stats.maxHp,
    slots: stats.spellSlots ?? [],
    limited,
    pools: Object.fromEntries(
      pools.map((ability) => [
        ability.key,
        { key: ability.key, name: ability.name, max: ability.pool! },
      ]),
    ),
    hitDice: { count: count!, die: die! },
    preparedLimit: sample.preparedLimit,
    spells: sheetSpells,
    sheetSpells,
    usable: limitedAbilities
      .filter((ability) => ability.timing !== 'trait')
      .map((ability) => ({ ...sheetAbility(ability), lingers: sample.lingering[ability.key] })),
    automatic: limitedAbilities.filter((ability) => ability.timing === 'trait').map(sheetAbility),
    healingPools: pools.map((ability) => ({
      ...sheetAbility(ability),
      max: ability.pool!,
      curesPoison: ability.text.some((token) => isRuleRef(token) && token.key === 'poisoned'),
    })),
    ...(dropToOne ? { dropToOne: dropToOne.key } : {}),
    attacks: abilities
      .filter((ability) => ability.attack)
      .map((ability) => {
        const attack = deriveAttack(ability.attack!, stats)
        return {
          ...sheetAbility(ability),
          bonus: attack.bonus,
          damage: attack.damage
            .map((damage) => `${damage.roll}${damage.type ? ` ${damageLabel(damage.type)}` : ''}`)
            .join(' + '),
        }
      }),
    passives: abilities
      .filter(
        (ability) =>
          !ability.attack && !ability.uses && !ability.pool && ability.key !== 'spellcasting',
      )
      .map(sheetAbility),
    alwaysPrepared,
    known: [...sample.knownSpells],
    ...(casting
      ? {
          spellSaveDc: block.saveDc[casting],
          spellAttack: block.proficiencyBonus + block.modifier[casting],
        }
      : {}),
    scores: ABILITY_KEYS.map((id) => ({
      id,
      label: rules[id].short ?? rules[id].name,
      score: stats.scores[id],
      modifier: block.modifier[id],
    })),
    saves: ABILITY_KEYS.map((id) => ({
      id,
      label: rules[id].short ?? rules[id].name,
      bonus: block.saves[id],
      proficient: Boolean(stats.saves?.[id]),
    })),
    skills: block.skills.map(({ label, bonus }) => ({ label, bonus })),
    checks: sheetChecks(stats.skills, block),
    facts: [
      { label: 'Initiative', value: signed(block.initiative) },
      { label: 'Speed', value: formatSpeed(stats.speed) },
      { label: 'Passive Perception', value: String(block.passivePerception) },
      ...block.senses.map(({ sense, feet }) => ({
        label: rules[sense].name,
        value: `${feet} ft.`,
      })),
    ],
  }
}

/** The PCs the prototype can play: those with a stat block and a sample entry. */
export function playableKeys(): string[] {
  return Object.keys(PLAY_SAMPLES).filter((key) => {
    const pc = (pcRecords as Readonly<Record<string, PC>>)[key]
    return Boolean(pc?.stats && pc.level)
  })
}

/** The sheet of one PC by registry key, or nothing when the prototype can't play them. */
export function sheetFor(key: string): Sheet | undefined {
  const pc = (pcRecords as Readonly<Record<string, PC>>)[key]
  const sample = PLAY_SAMPLES[key]
  if (!pc?.stats || !pc.level || !sample) return undefined
  return buildSheet({
    key,
    pc,
    stats: { ...pc.stats, level: pc.level },
    sample,
    spells: librarySpells,
  })
}

/** What the sheet starts from, and what "Reset prototype" returns to: rested, with the samples. */
export function startingState(sheet: Sheet): PlayState {
  const sample = PLAY_SAMPLES[sheet.key]
  const fresh = freshState(sheet)
  if (!sample) return fresh
  return {
    ...fresh,
    prepared: [...sample.preparedSpells],
    bag: sample.bag.map((entry) => ({ ...entry })),
    coins: { ...sample.coins },
    effects: sample.effects.map((effect, index) => ({ ...effect, id: index + 1 })),
    nextEffectId: sample.effects.length + 1,
  }
}
