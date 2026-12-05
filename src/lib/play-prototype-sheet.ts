import type { z } from 'zod'

import pcRecords from '#/data/pcs/_index'
import type { Spell } from '#/definitions/library'
import type { PC } from '#/definitions/pc'
import type { CreatureAbility, PcSpell } from '#/definitions/stat-block'

import { contentToText, effectsOn, pcStatLine } from './campaign'
import type { LibraryCompanion } from './companion'
import { spells as librarySpells } from './library-spells'
import { playablePc, preparedLimitOf, proficiencyLines } from './pc-build'
import type { Limited, PlayRules, PlayState, RulesSpell } from './play-prototype'
import { freshState } from './play-prototype'
import {
  groupOfIntent,
  spellGroup,
  turnCost,
  type ActionGroup,
  type TurnCost,
} from './play-prototype-actions'
import { sheetChecks, type SheetCheck } from './play-prototype-checks'
import { PLAY_SAMPLES, type PlaySample } from './play-prototype-samples'
import { ABILITY_KEYS, isRuleRef, rules, type AbilityId } from './rules'
import {
  damageLabel,
  deriveAttack,
  deriveStatBlock,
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
  group: ActionGroup
  cost: TurnCost
}

export type SheetAttack = SheetAbility & {
  bonus: number
  /** "1d10 + 5 bludgeoning". */
  damage: string
  /** The dice alone, for a line with little room: "1d10 + 5". */
  roll: string
}

export type SheetSpell = RulesSpell & {
  entry: Spell
  /** The icon of the ability the stat block writes this spell out as, when it does. */
  icon?: string
  /** The first part of the casting time, e.g. "Bonus Action". */
  time: string
  /** What a bigger slot adds, from the spell's own text. */
  higherLevels?: string
  group: ActionGroup
  /** It is cast right after you hit with a weapon, such as a smite. */
  afterHit?: true
}

/** A lasting effect the campaign put on the character, such as a card's mark. */
export type LastingEffect = {
  slug: string
  name: string
  icon: string
  text: string
  /** What it asks to be reminded of, by the DM tool's trigger. */
  triggers: readonly { on: string; text: string }[]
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
  /** Things you can always do on your turn, such as Extra Attack. */
  features: SheetAbility[]
  /** What is always on. */
  traits: SheetAbility[]
  healingPools: (SheetAbility & { max: number; curesPoison: boolean })[]
  /** The use that keeps you at 1 HP when you would drop to 0, such as Relentless Endurance. */
  dropToOne?: string
  attacks: SheetAttack[]
  sheetSpells: Readonly<Record<string, SheetSpell>>
  alwaysPrepared: string[]
  known: string[]
  spellSaveDc?: number
  spellAttack?: number
  scores: { id: AbilityId; label: string; score: number; modifier: number }[]
  saves: { id: AbilityId; label: string; bonus: number; proficient: boolean }[]
  /** Every skill with what you add to the d20, trained or not. */
  checks: SheetCheck[]
  /** Walking speed in feet. */
  speed: number
  senses: { label: string; value: string }[]
  /** Empty when the PC's data lists none. */
  languages: readonly string[]
  /** Armour, weapon, tool and vehicle training. */
  proficiencies: { label: string; value: string }[]
  /** Keys of the spells and abilities that belong outside a fight. */
  outOfCombat: readonly string[]
  /** What the campaign put on the character for good. */
  lasting: readonly LastingEffect[]
  /** The library creature the companion spell summons, and the form picked, when known. */
  companionSource?: { publication: string; monster: string; option?: string }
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
    group: ability.attack ? 'damage' : groupOfIntent(ability.intent),
    cost: turnCost(ability.timing),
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
  free: PcSpell['free'],
  icon: string | undefined,
  group: ActionGroup | undefined,
): SheetSpell {
  const paragraphs = entry.text.map(contentToText)
  const higher = paragraphs.find((paragraph) => HIGHER_LEVELS.test(paragraph))
  return {
    key,
    name: entry.name,
    level: entry.level,
    concentration: entry.duration.startsWith('Concentration'),
    ...(free === 'at will'
      ? { atWill: true as const }
      : free
        ? { freeCast: freeCastKey(key) }
        : {}),
    entry,
    ...(icon ? { icon } : {}),
    time: entry.castingTime.split(',')[0]!,
    ...(higher ? { higherLevels: higher.replace(HIGHER_LEVELS, '') } : {}),
    // The first paragraph says what the spell does; later ones may hold a summoned stat block.
    group: group ?? spellGroup(paragraphs[0] ?? ''),
    ...(/\bRitual\b/.test(entry.castingTime) ? { ritual: true as const } : {}),
    ...(/after hitting/i.test(entry.castingTime) ? { afterHit: true as const } : {}),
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
  lasting?: readonly LastingEffect[]
}): Sheet {
  const { key, pc, stats, sample, spells } = input
  const block = deriveStatBlock(stats)
  const spellOf = (spellKey: string) => {
    const entry = spells[spellKey]
    if (!entry) throw new Error(`Play prototype: the library has no spell ${spellKey}`)
    return entry
  }
  const buildSpells = stats.spells ?? []
  const sheetSpells = Object.fromEntries(
    buildSpells.map(({ spell, free, ability }) => [
      spell.key,
      sheetSpell(
        spell.key,
        spellOf(spell.key),
        free,
        stats.abilities.find((candidate) => candidate.key === ability)?.icon,
        sample.spellGroups[spell.key],
      ),
    ]),
  )
  // Cantrips and spells that are always prepared can be cast any day; the rest are prepared.
  const isAlways = ({ spell, alwaysPrepared }: PcSpell) =>
    alwaysPrepared === true || spellOf(spell.key).level === 0
  const alwaysPrepared = buildSpells.filter(isAlways).map(({ spell }) => spell.key)
  const known = buildSpells.filter((entry) => !isAlways(entry)).map(({ spell }) => spell.key)
  // A spell the stat block also writes out as an ability is shown once, as the spell.
  const writtenOut = new Set(buildSpells.flatMap(({ ability }) => (ability ? [ability] : [])))
  const abilities = stats.abilities.filter((ability) => !writtenOut.has(ability.key))
  const limitedAbilities = abilities.filter((ability) => ability.uses)
  const companion = pc.companions?.find(
    (candidate): candidate is LibraryCompanion => 'spell' in candidate && !!candidate.spell,
  )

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
    ...buildSpells.flatMap(({ spell, free }) => {
      if (!free || free === 'at will') return []
      const key = freeCastKey(spell.key)
      const name = `Free ${sheetSpells[spell.key]!.name}`
      const shortRest = free.recharge === 'Short rest' ? 'all' : 'none'
      return [[key, { key, name, max: free.uses, shortRest }]]
    }),
  ])
  const pools = abilities.filter((ability) => ability.pool)
  const active = abilities.filter(
    (ability) =>
      !ability.attack && !ability.uses && !ability.pool && ability.key !== 'spellcasting',
  )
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
    hitDice: (stats.hitDice ?? []).map((dice) => {
      const [count, die] = dice.split('d').map(Number)
      return { count: count!, die: die! }
    }),
    conModifier: block.modifier.con,
    ...(companion?.spell
      ? {
          companion: { spell: companion.spell.key, name: companion.name ?? 'Your companion' },
          companionSource: {
            publication: companion.publication.key,
            monster: companion.creature.key,
            ...(companion.options?.[0] ? { option: companion.options[0] } : {}),
          },
        }
      : {}),
    preparedLimit: preparedLimitOf(pc) ?? 0,
    spells: sheetSpells,
    sheetSpells,
    usable: limitedAbilities
      .filter((ability) => ability.timing !== 'trait')
      .map((ability) => ({ ...sheetAbility(ability), lingers: sample.lingering[ability.key] })),
    automatic: limitedAbilities.filter((ability) => ability.timing === 'trait').map(sheetAbility),
    features: active.filter((ability) => ability.timing !== 'trait').map(sheetAbility),
    traits: active.filter((ability) => ability.timing === 'trait').map(sheetAbility),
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
          roll: attack.damage.map((damage) => damage.roll).join(' + '),
          damage: attack.damage
            .map((damage) => `${damage.roll}${damage.type ? ` ${damageLabel(damage.type)}` : ''}`)
            .join(' + '),
        }
      }),
    alwaysPrepared,
    known,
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
    checks: sheetChecks(stats.skills, block),
    speed: stats.speed.walk ?? 0,
    senses: block.senses.map(({ sense, feet }) => ({
      label: rules[sense].name,
      value: `${feet} ft.`,
    })),
    languages: pc.languages ?? [],
    proficiencies: proficiencyLines(stats.proficiencies),
    outOfCombat: sample.outOfCombat,
    lasting: input.lasting ?? [],
  }
}

/** The lasting effects the campaign has on a PC that are still in force. */
export function lastingEffects(slug: string): LastingEffect[] {
  return effectsOn('pc', slug)
    .filter((entry) => entry.status === 'active')
    .map((entry) => ({
      slug: entry.effect.slug,
      name: entry.effect.data.name,
      icon: entry.effect.data.icon,
      text: entry.effect.data.rules.map(contentToText).join(' '),
      triggers: (entry.effect.data.triggers ?? []).map((trigger) => ({
        on: trigger.on,
        text: trigger.reminder.map(contentToText).join(' '),
      })),
    }))
}

/** The characters a player can pick: everyone still at the table, by name. */
export function pickablePcs(all: Readonly<Record<string, PC>>) {
  return Object.entries(all)
    .filter(([, pc]) => pc.status !== 'retired')
    .map(([key, pc]) => ({ key, name: pc.name, line: pcStatLine(pc), avatar: pc.avatar }))
    .toSorted((left, right) => left.name.localeCompare(right.name))
}

/** The PCs the prototype can play: those with a playable build and a sample entry. */
export function playableKeys(): string[] {
  return Object.keys(PLAY_SAMPLES).filter((key) => {
    const pc = (pcRecords as Readonly<Record<string, PC>>)[key]
    return Boolean(pc && playablePc(pc))
  })
}

/** The sheet of one PC by registry key, or nothing when the prototype can't play them. */
export function sheetFor(key: string): Sheet | undefined {
  const pc = (pcRecords as Readonly<Record<string, PC>>)[key]
  const sample = PLAY_SAMPLES[key]
  const stats = pc && playablePc(pc)
  if (!pc || !stats || !sample) return undefined
  return buildSheet({
    key,
    pc,
    stats,
    sample,
    spells: librarySpells,
    lasting: lastingEffects(pc.slug),
  })
}

/**
 * What the sheet starts from, and what "Reset prototype" returns to: rested, nothing prepared yet,
 * with the samples.
 */
export function startingState(sheet: Sheet): PlayState {
  const sample = PLAY_SAMPLES[sheet.key]
  const fresh = freshState(sheet)
  if (!sample) return fresh
  return {
    ...fresh,
    bag: sample.bag.map((entry) => ({ ...entry })),
    coins: { ...sample.coins },
    effects: sample.effects.map((effect, index) => ({ ...effect, id: index + 1 })),
    nextEffectId: sample.effects.length + 1,
  }
}
