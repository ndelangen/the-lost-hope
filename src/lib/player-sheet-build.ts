import type { z } from 'zod'

import beastRecords from '#/data/beasts/_index'
import pcRecords from '#/data/pcs/_index'
import type { Beast } from '#/definitions/beast'
import { CLASS_NAMES } from '#/definitions/character-class'
import type { Content } from '#/definitions/content'
import type { Spell } from '#/definitions/library'
import type { PC } from '#/definitions/pc'
import type { CreatureAbility, PcSpell, StatBlock } from '#/definitions/stat-block'

import { abilitySteps, type DmStep } from './ability-steps'
import { contentToText, effectsOn, pcStatLine } from './campaign'
import { spells as librarySpells } from './library-spells'
import {
  castingAbilityOfClass,
  classLevel,
  playablePc,
  preparationsOf,
  proficiencyLines,
  type PrepareChange,
} from './pc-build'
import type { Limited, PlayRules, PreparedList, RulesSpell } from './player-sheet'
import {
  groupOfIntent,
  spellGroup,
  turnCost,
  type ActionGroup,
  type TurnCost,
} from './player-sheet-actions'
import { sheetChecks, type SheetCheck } from './player-sheet-checks'
import { ABILITY_KEYS, isRuleRef, rules, type AbilityId, type RuleKey } from './rules'
import { spellArea, type SpellArea } from './spell-area'
import { spellChoices } from './spell-choices'
import { SPELL_GISTS } from './spell-gists'
import { spellTextAt } from './spell-levels'
import { cantripTextAt, spellNumbers, type SpellNumber } from './spell-rolls'
import {
  damageLabel,
  deriveAttack,
  deriveSaveDamage,
  deriveStatBlock,
  proficiencyOf,
  type DerivedDamage,
  type DerivedStats,
  type PlayablePcStats,
} from './stat-block'

/**
 * The character behind the player sheet: one PC's build read into the lists the sheet shows, with
 * the library's spells.
 */

type Ability = z.infer<typeof CreatureAbility>

export type SheetAbility = Pick<Ability, 'key' | 'name' | 'icon' | 'text' | 'addsTo'> & {
  /** "Bonus action", or how a trait shows up. */
  when: string
  /**
   * What happens when you use it, step by step, for one that makes its targets save: who it
   * catches, the save and your DC, and what a failure does. Its text is in the steps.
   */
  steps?: readonly DmStep[]
  /** The dice of what a failed save does, for one that hurts. */
  numbers?: readonly SpellNumber[]
  /** The area of effect its save catches, to draw on the grid. */
  area?: SpellArea
  group: ActionGroup
  cost: TurnCost
}

/** An ability with a number of uses. */
export type LimitedAbility = SheetAbility & {
  /** The key in `limited` its uses are counted under: its own, or that of one it shares them with. */
  spends: string
  /** How long what it does lasts, when it does. */
  lingers?: string
}

export type SheetAttack = SheetAbility & {
  bonus: number
  /** What a hit rolls: "1d10 + 5", bludgeoning damage. */
  numbers: readonly SpellNumber[]
  /** The dice alone, for a line with little room: "1d10 + 5". */
  roll: string
  /** Made with a weapon, not a spell's own attack: smites and Sneak Attack go with these. */
  weapon?: true
}

/** What you cast with: the DC your targets save against, and what you add to a spell attack. */
export type CastingNumbers = { saveDc: number; attack: number }

export type SheetSpell = RulesSpell & {
  entry: Spell
  /** The icon of the ability the stat block writes this spell out as, when it does. */
  icon?: string
  /** The first part of the casting time, e.g. "Bonus Action". */
  time: string
  /** What it does in one line, whatever the level it is cast at. */
  gist?: string
  /**
   * What to roll and what else its level decides, at each level the character can cast it at (0
   * for a cantrip), and its text with that level's numbers where they are not the printed ones.
   */
  atLevel: Readonly<Record<number, { numbers: readonly SpellNumber[]; text?: Content }>>
  group: ActionGroup
  /** It is cast right after you hit with a weapon, such as a smite. */
  afterHit?: true
  /** The area of effect its text names, to draw on the grid. */
  area?: SpellArea
  /** Its text has you make a spell attack. */
  spellAttack?: true
  /** Your numbers for it, from the ability its class casts with. */
  yours?: CastingNumbers
  /** The save its targets make against your DC, e.g. "Wisdom". */
  save?: string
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

/** What one class chooses its prepared spells from, and when it may change them. */
export type SheetPreparing = PreparedList & {
  /** "Warlock". */
  name: string
  change: PrepareChange
  /** The choices are what is in the character's spellbook. */
  spellbook?: true
}

export type Sheet = Omit<PlayRules, 'preparing'> & {
  preparing: readonly SheetPreparing[]
  /** How many spells every class prepares together. */
  preparedLimit: number
  key: string
  name: string
  line: string
  avatar?: string
  ac: number
  armor?: string
  block: DerivedStats
  conSave: number
  /** Limited things the player uses on purpose, in sheet order. */
  usable: LimitedAbility[]
  /** Limited traits that happen by themselves. */
  automatic: LimitedAbility[]
  /** Things you can always do on your turn, such as Extra Attack. */
  features: SheetAbility[]
  /** What is always on. */
  traits: SheetAbility[]
  healingPools: (SheetAbility & { max: number; curesPoison: boolean })[]
  /** The use that keeps you at 1 HP when you would drop to 0, such as Relentless Endurance. */
  dropToOne?: string
  attacks: SheetAttack[]
  /** What they hit with when a creature leaves their reach: the best melee weapon, or a fist. */
  opportunity: SheetAttack
  sheetSpells: Readonly<Record<string, SheetSpell>>
  alwaysPrepared: string[]
  /** Every spell they may choose to prepare, whatever class it is for. */
  known: string[]
  /**
   * What a new sheet starts with prepared: the spells the build names, when they are no more than
   * the character can prepare, else none, to choose.
   */
  startsPrepared: string[]
  /** Your spell numbers, one entry per ability you cast with, named after the classes that use it. */
  casters: readonly (CastingNumbers & { name: string })[]
  scores: { id: AbilityId; label: string; score: number; modifier: number }[]
  saves: { id: AbilityId; label: string; bonus: number; proficient: boolean; aura: number }[]
  /** Every skill with what you add to the d20, trained or not. */
  checks: SheetCheck[]
  /** Walking speed in feet. */
  speed: number
  senses: { label: string; value: string }[]
  /** Empty when the PC's data lists none. */
  languages: readonly string[]
  /** Armour, weapon, tool and vehicle training. */
  proficiencies: { label: string; value: string }[]
  /** The damage types they take half of. */
  resistances: readonly string[]
  /** Keys of the spells and abilities that belong outside a fight. */
  outOfCombat: readonly string[]
  /** What the campaign put on the character for good. */
  lasting: readonly LastingEffect[]
  /**
   * Where the companion's stat block comes from: the library creature its spell summons (and the
   * form picked, when known), or the campaign beast the character keeps.
   */
  companionSource?:
    | { kind: 'library'; publication: string; monster: string; option?: string }
    | { kind: 'beast'; stats: StatBlock }
}

/** The first save a spell's text calls for, e.g. "Wisdom saving throw". */
const SAVE = /\b(Strength|Dexterity|Constitution|Intelligence|Wisdom|Charisma) saving throw/

const capitalized = (text: string) => text.charAt(0).toUpperCase() + text.slice(1)

/** Damage as what to roll and what it is, for `when` it is dealt. */
const damageNumbers = (
  damage: readonly Pick<DerivedDamage, 'roll' | 'type'>[],
  when: string,
): SpellNumber[] =>
  damage.map(({ roll, type }) => ({
    value: roll,
    says: `${type ? `${damageLabel(type)} ` : ''}damage`,
    when,
    roll: true,
  }))

function sheetAbility(ability: Ability, stats: PlayablePcStats): SheetAbility {
  return {
    key: ability.key,
    name: ability.name,
    icon: ability.icon,
    text: ability.text,
    ...(ability.addsTo ? { addsTo: ability.addsTo } : {}),
    // The sheet says what it costs on its own, so the steps start after that.
    ...(ability.save && !ability.attack
      ? { steps: abilitySteps(ability, stats, ability.timing).slice(1) }
      : {}),
    ...(ability.save?.onFail.damage?.length && !ability.attack
      ? { numbers: damageNumbers(deriveSaveDamage(ability.save, stats), 'If it fails the save') }
      : {}),
    ...(ability.save && 'area' in ability.save.target
      ? {
          area: {
            shape: ability.save.target.area.shape.key as SpellArea['shape'],
            size: ability.save.target.area.size,
            ...(ability.save.target.area.width ? { width: ability.save.target.area.width } : {}),
          },
        }
      : {}),
    when: ability.timing === 'trait' ? 'happens by itself' : capitalized(ability.timing),
    group: ability.attack ? 'damage' : groupOfIntent(ability.intent),
    cost: turnCost(ability.timing),
  }
}

/** The best melee weapon by what it adds to hit, then by its damage; without one, a fist. */
function opportunityAttack(
  attacks: readonly (SheetAttack & { melee: boolean; average: number })[],
  block: DerivedStats,
  stats: PlayablePcStats,
): SheetAttack {
  const [best] = attacks
    .filter((attack) => attack.melee)
    .toSorted((left, right) => right.bonus - left.bonus || right.average - left.average)
  if (best) {
    const { melee: _melee, average: _average, ...attack } = best
    return attack
  }
  const damage = String(Math.max(0, 1 + block.modifier.str))
  return {
    key: 'unarmed-strike',
    name: 'Unarmed Strike',
    icon: 'gi/GiFist',
    text: [],
    when: 'Reaction',
    group: 'damage',
    cost: 'reaction',
    bonus: block.modifier.str + proficiencyOf(stats),
    roll: damage,
    numbers: [{ value: damage, says: 'bludgeoning damage', when: 'On a hit', roll: true }],
    weapon: true,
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
  levels: readonly number[],
  casting: { modifier?: number; yours?: CastingNumbers; characterLevel: number },
): SheetSpell {
  const paragraphs = entry.text.map(contentToText)
  const atLevel = Object.fromEntries(
    [entry.level, ...(entry.level === 0 ? [] : levels.filter((level) => level > entry.level))].map(
      (level) => {
        const text =
          level === 0
            ? cantripTextAt(key, entry.text, casting.characterLevel)
            : spellTextAt(entry, level)
        return [
          level,
          { numbers: spellNumbers(key, entry, level, casting), ...(text ? { text } : {}) },
        ]
      },
    ),
  )
  const save = paragraphs.map((paragraph) => SAVE.exec(paragraph)).find(Boolean)
  const area = spellArea(paragraphs)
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
    // Rounds and minutes, not "up to 1 hour": a slot of a higher level can make that one longer.
    ...(/\b(round|minute)s?\b/i.test(entry.duration) ? { brief: true as const } : {}),
    entry,
    ...(casting.yours ? { yours: casting.yours } : {}),
    ...(icon ? { icon } : {}),
    time: entry.castingTime.split(',')[0]!,
    ...(SPELL_GISTS[key] ? { gist: SPELL_GISTS[key] } : {}),
    atLevel,
    // The first paragraph says what the spell does; later ones may hold a summoned stat block.
    group: spellGroup(paragraphs[0] ?? ''),
    ...(/\bRitual\b/.test(entry.castingTime) ? { ritual: true as const } : {}),
    ...(/after hitting/i.test(entry.castingTime) ? { afterHit: true as const } : {}),
    ...(paragraphs.some((paragraph) => /spell attack/i.test(paragraph))
      ? { spellAttack: true as const }
      : {}),
    ...(save ? { save: save[1]! } : {}),
    ...(area ? { area } : {}),
  }
}

/** The ability a PC casts with, read from the save DC its Spellcasting text names. */
function spellcastingAbility(abilities: readonly Ability[]): AbilityId | undefined {
  for (const token of abilities.find((ability) => ability.key === 'spellcasting')?.text ?? [])
    if (typeof token === 'object' && 'dc' in token) return token.dc
  return undefined
}

/**
 * How long a used ability stays on you, read from its own words: "For 10 minutes you know…".
 * Only an ability that says so about you lingers; one that does something to a target does not.
 */
export function lingerOf(text: string): string | undefined {
  return /^For (\d+ (?:rounds?|minutes?|hours?)),? you\b/i.exec(text)?.[1]
}

/** Ten minutes or longer is not for the middle of a fight. */
const lastsLong = (duration: string | undefined) =>
  Boolean(duration) && (/hour/.test(duration!) || Number.parseInt(duration!, 10) >= 10)

/** The stat block of a campaign beast a PC keeps, when it has its own. */
function beastStats(key: string, beasts: Readonly<Record<string, Beast>>): StatBlock | undefined {
  const stats = beasts[key]?.stats
  return stats && !('ref' in stats) ? stats : undefined
}

export function buildSheet(input: {
  key: string
  pc: PC
  stats: PlayablePcStats
  spells: Readonly<Record<string, Spell>>
  beasts?: Readonly<Record<string, Beast>>
  lasting?: readonly LastingEffect[]
}): Sheet {
  const { key, pc, stats, spells } = input
  const block = deriveStatBlock(stats)
  const spellOf = (spellKey: string) => {
    const entry = spells[spellKey]
    if (!entry) throw new Error(`Player sheet: the library has no spell ${spellKey}`)
    return entry
  }
  const named = stats.spells ?? []
  const preparations = preparationsOf(pc) ?? []
  const preparing: SheetPreparing[] = preparations.map((entry) => ({
    name: CLASS_NAMES[entry.class],
    limit: entry.limit,
    spells: spellChoices(entry, named, spells),
    swapsOne: entry.change.count === 'one',
    change: entry.change,
    ...(entry.class === 'wizard' ? { spellbook: true as const } : {}),
  }))
  const preparedLimit = preparing.reduce((sum, { limit }) => sum + limit, 0)
  const known = preparing.flatMap((list) => list.spells)
  // What the build says of a spell, then the rest of what their classes offer.
  const namedKeys = new Set(named.map(({ spell }) => spell.key))
  const buildSpells: Pick<PcSpell, 'spell' | 'class' | 'alwaysPrepared' | 'free' | 'ability'>[] = [
    ...named,
    ...preparations.flatMap((entry, index) =>
      preparing[index]!.spells.filter((spellKey) => !namedKeys.has(spellKey)).map((spellKey) => ({
        spell: { ref: 'spell' as const, key: spellKey },
        class: entry.class,
      })),
    ),
  ]
  // Each class casts with its own ability; a spell from elsewhere goes by the sheet's own text.
  const ownCasting = spellcastingAbility(stats.abilities)
  const castingNumbers = (ability: AbilityId): CastingNumbers => ({
    saveDc: 8 + block.proficiencyBonus + block.modifier[ability],
    attack: block.proficiencyBonus + block.modifier[ability],
  })
  const characterLevel = (pc.classes ?? []).reduce((sum, { level = 0 }) => sum + level, 0)
  const castingOf = (key: PcSpell['class']) => {
    const ability = (key && castingAbilityOfClass(key)) ?? ownCasting
    return {
      characterLevel,
      ...(ability ? { modifier: block.modifier[ability], yours: castingNumbers(ability) } : {}),
    }
  }
  const casterNames = new Map<AbilityId, string[]>()
  for (const entry of preparations) {
    const ability = castingAbilityOfClass(entry.class)
    if (ability)
      casterNames.set(ability, [...(casterNames.get(ability) ?? []), CLASS_NAMES[entry.class]])
  }
  if (casterNames.size === 0 && ownCasting) casterNames.set(ownCasting, ['Spells'])
  // The spell's own level counts too: a free cast or a ritual is cast at it.
  const slotLevels = Array.from(
    { length: Math.max(stats.spellSlots?.length ?? 0, stats.pactSlots?.level ?? 0) },
    (_, index) => index + 1,
  )
  const sheetSpells = Object.fromEntries(
    buildSpells.map(({ spell, class: from, free, ability }) => [
      spell.key,
      sheetSpell(
        spell.key,
        spellOf(spell.key),
        free,
        stats.abilities.find((candidate) => candidate.key === ability)?.icon,
        slotLevels,
        castingOf(from),
      ),
    ]),
  )
  // Cantrips and spells that are always prepared can be cast any day; the rest are prepared.
  const isAlways = ({ spell, alwaysPrepared }: Pick<PcSpell, 'spell' | 'alwaysPrepared'>) =>
    alwaysPrepared === true || spellOf(spell.key).level === 0
  const alwaysPrepared = buildSpells.filter(isAlways).map(({ spell }) => spell.key)
  const picked = named.filter((entry) => !isAlways(entry)).map(({ spell }) => spell.key)
  // A spell the stat block also writes out as an ability is shown once, as the spell.
  const writtenOut = new Set(buildSpells.flatMap(({ ability }) => (ability ? [ability] : [])))
  const abilities = stats.abilities.filter((ability) => !writtenOut.has(ability.key))
  const limitedAbilities = abilities.filter((ability) => ability.uses || ability.sharesUses)
  const limitedAbility = (ability: Ability) => ({
    ...sheetAbility(ability, stats),
    spends: ability.sharesUses ?? ability.key,
  })
  const companion = companionOf(pc, input.beasts ?? {})
  const lingering = (ability: Ability) => lingerOf(contentToText(ability.text))

  const limited: Record<string, Limited> = Object.fromEntries([
    ...limitedAbilities.flatMap(({ key: id, name, usesName, uses, recharge }) =>
      uses
        ? [[id, { key: id, name: usesName ?? name, max: uses, shortRest: shortRestOf(recharge) }]]
        : [],
    ),
    ...buildSpells.flatMap(({ spell, free }) => {
      if (!free || free === 'at will') return []
      const key = freeCastKey(spell.key)
      const name = `Free ${sheetSpells[spell.key]!.name}`
      const shortRest = free.recharge === 'Short rest' ? 'all' : 'none'
      return [[key, { key, name, max: free.uses, shortRest }]]
    }),
  ])
  const pools = abilities.filter((ability) => ability.pool)
  const attacks: (SheetAttack & { melee: boolean; average: number })[] = abilities
    .filter((ability) => ability.attack)
    .map((ability) => {
      const attack = deriveAttack(ability.attack!, stats)
      const spell = stats.spells?.some((entry) => entry.ability === ability.key)
      return {
        ...sheetAbility(ability, stats),
        ...(spell ? {} : { weapon: true as const }),
        bonus: attack.bonus,
        roll: attack.damage.map((damage) => damage.roll).join(' + '),
        numbers: damageNumbers(attack.damage, 'On a hit'),
        melee: ability.attack!.kind === 'melee' && !spell,
        average: attack.damage.reduce((sum, damage) => sum + damage.amount, 0),
      }
    })
  const active = abilities.filter(
    (ability) =>
      !ability.attack &&
      !limitedAbilities.includes(ability) &&
      !ability.pool &&
      ability.key !== 'spellcasting',
  )
  const dropToOne = limitedAbilities.find((ability) => ability.key === 'relentless-endurance')
  const slotRecovery = limitedAbilities.find((ability) => ability.key === 'arcane-recovery')
  const inspiredByRest = abilities.some((ability) => ability.key === 'resourceful')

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
    ...(stats.pactSlots ? { pact: stats.pactSlots } : {}),
    ...(slotRecovery
      ? {
          slotRecovery: {
            key: slotRecovery.key,
            levels: Math.ceil((classLevel(pc, 'wizard') ?? 0) / 2),
          },
        }
      : {}),
    ...(inspiredByRest ? { inspiredByRest: true as const } : {}),
    ...companion,
    preparing,
    preparedLimit,
    spells: sheetSpells,
    sheetSpells,
    usable: limitedAbilities
      .filter((ability) => ability.timing !== 'trait')
      .map((ability) => ({ ...limitedAbility(ability), lingers: lingering(ability) })),
    automatic: limitedAbilities.filter((ability) => ability.timing === 'trait').map(limitedAbility),
    features: active
      .filter((ability) => ability.timing !== 'trait')
      .map((ability) => sheetAbility(ability, stats)),
    traits: active
      .filter((ability) => ability.timing === 'trait')
      .map((ability) => sheetAbility(ability, stats)),
    healingPools: pools.map((ability) => ({
      ...sheetAbility(ability, stats),
      max: ability.pool!,
      curesPoison: ability.text.some((token) => isRuleRef(token) && token.key === 'poisoned'),
    })),
    ...(dropToOne ? { dropToOne: dropToOne.key } : {}),
    attacks: attacks.map(({ melee: _melee, average: _average, ...attack }) => attack),
    opportunity: opportunityAttack(attacks, block, stats),
    alwaysPrepared,
    known,
    startsPrepared: picked.length <= preparedLimit ? picked : [],
    casters: [...casterNames].map(([ability, names]) => ({
      name: names.join(' and '),
      ...castingNumbers(ability),
    })),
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
      aura: block.auraOnSaves,
    })),
    checks: sheetChecks(stats.skills, block),
    speed: stats.speed.walk ?? 0,
    senses: block.senses.map(({ sense, feet }) => ({
      label: rules[sense].name,
      value: `${feet} ft.`,
    })),
    languages: pc.languages ?? [],
    resistances: (stats.damageResistances ?? []).map((rule) => rules[rule.key as RuleKey].name),
    proficiencies: proficiencyLines(stats.proficiencies),
    outOfCombat: [
      ...(companion?.companion.spell ? [companion.companion.spell] : []),
      ...limitedAbilities
        .filter((ability) => lastsLong(lingering(ability)))
        .map((ability) => ability.key),
    ],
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

/**
 * The companion on the sheet: the first one the build names that the sheet can run, which is a
 * library creature a spell of the build summons, or a campaign beast with its own stat block.
 */
function companionOf(
  pc: PC,
  beasts: Readonly<Record<string, Beast>>,
):
  | (Pick<Sheet, 'companion' | 'companionSource'> & { companion: NonNullable<Sheet['companion']> })
  | undefined {
  for (const candidate of pc.companions ?? []) {
    if ('beast' in candidate) {
      const stats = beastStats(candidate.beast.key, beasts)
      const name = beasts[candidate.beast.key]?.name
      if (stats && name) return { companion: { name }, companionSource: { kind: 'beast', stats } }
    } else if (candidate.spell)
      return {
        companion: { spell: candidate.spell.key, name: candidate.name ?? 'Your companion' },
        companionSource: {
          kind: 'library',
          publication: candidate.publication.key,
          monster: candidate.creature.key,
          ...(candidate.options?.[0] ? { option: candidate.options[0] } : {}),
        },
      }
  }
  return undefined
}

/** The sheet of one PC by registry key, or nothing when they are retired or have no build. */
export function sheetFor(key: string): Sheet | undefined {
  const pc = Object.hasOwn(pcRecords, key)
    ? (pcRecords as Readonly<Record<string, PC>>)[key]
    : undefined
  const stats = pc && pc.status !== 'retired' ? playablePc(pc) : undefined
  if (!pc || !stats) return undefined
  return buildSheet({
    key,
    pc,
    stats,
    spells: librarySpells,
    beasts: beastRecords,
    lasting: lastingEffects(pc.slug),
  })
}
