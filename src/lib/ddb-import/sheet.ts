import { z } from 'zod'

import { ARMOR_KINDS, CLASS_KEYS, type ClassKey } from '#/definitions/character-class'

import { ABILITY_KEYS, SENSE_KEYS, SKILL_KEYS, type AbilityId } from '../rules'

/**
 * A D&D Beyond character sheet, read from the public character JSON (character-service v5). The
 * JSON stores the player's choices, not totals: base scores plus bonuses, proficiencies as
 * modifiers. This module checks the parts the import reads and sums them into a build in the
 * sheet's own names; `./draft.ts` matches it to library refs and the PC's data.
 *
 * The schema keeps only what the import reads, so a parsed sheet holds character statistics and
 * nothing personal (notes, traits, account names, the campaign roster).
 */

const id = z.number().int()
const optionalNumber = z.number().nullable().optional()
const flag = z.boolean().nullable().optional()

const Stat = z.object({ id, value: z.number().nullable() })

const LimitedUse = z
  .object({
    resetType: optionalNumber,
    maxUses: optionalNumber,
    statModifierUsesId: optionalNumber,
    useProficiencyBonus: flag,
    proficiencyBonusOperator: optionalNumber,
  })
  .nullable()
  .optional()

const Component = { componentId: optionalNumber, componentTypeId: optionalNumber }

const Modifier = z.object({
  type: z.string(),
  subType: z.string(),
  value: optionalNumber,
  friendlySubtypeName: z.string().nullable().optional(),
  ...Component,
})

const Feature = z.object({
  id,
  name: z.string(),
  requiredLevel: optionalNumber,
  hideInSheet: flag,
})

const CharacterClass = z.object({
  id,
  level: z.number().int().min(1).max(20),
  isStartingClass: flag,
  definition: z.object({ name: z.string() }),
  subclassDefinition: z.object({ name: z.string() }).nullable().optional(),
  classFeatures: z.array(z.object({ definition: Feature })),
})

const CharacterSpell = z.object({
  definition: z.object({ name: z.string(), level: z.number().int().min(0).max(9) }),
  alwaysPrepared: flag,
  usesSpellSlot: flag,
  limitedUse: LimitedUse,
  ...Component,
})

const Grant = z.object({
  ...Component,
  definition: z.object({
    id,
    name: z.string(),
    categories: z
      .array(z.object({ tagName: z.string().nullable().optional() }))
      .nullable()
      .optional(),
  }),
})

const Action = z.object({ name: z.string(), limitedUse: LimitedUse, ...Component })

const listsBySource = <T extends z.ZodType>(item: T) =>
  z.record(z.string(), z.array(item).nullable())

/** The parts of a D&D Beyond character the import reads. */
export const DdbSheet = z.object({
  stats: z.array(Stat),
  bonusStats: z.array(Stat),
  overrideStats: z.array(Stat),
  baseHitPoints: z.number().int(),
  bonusHitPoints: z.number().int().nullable(),
  overrideHitPoints: z.number().int().nullable(),
  race: z.object({
    fullName: z.string(),
    racialTraits: z.array(z.object({ definition: Feature })),
  }),
  classes: z.array(CharacterClass).min(1),
  feats: z.array(Grant),
  options: listsBySource(Grant),
  modifiers: listsBySource(Modifier),
  inventory: z.array(
    z.object({
      equipped: z.boolean(),
      isAttuned: z.boolean(),
      definition: z.object({ id, canAttune: flag }),
    }),
  ),
  customProficiencies: z.array(
    z.object({ name: z.string(), type: optionalNumber, proficiencyLevel: optionalNumber }),
  ),
  customSenses: z.array(z.object({ senseId: id, distance: z.number().nullable() })),
  classSpells: z.array(z.object({ characterClassId: id, spells: z.array(CharacterSpell) })),
  spells: listsBySource(CharacterSpell),
  actions: listsBySource(Action),
})

export type DdbSheet = z.infer<typeof DdbSheet>

/** Why a sheet could not be read. `private` means the player has not set the sheet Public. */
export class SheetUnavailable extends Error {
  constructor(
    readonly reason: 'private' | 'missing' | 'format',
    message: string,
  ) {
    super(message)
  }
}

/**
 * The character from a character-service response. D&D Beyond answers a sheet that is not Public
 * with 403 and `success: false`; a response this schema does not fit means its format changed.
 */
export function parseSheetResponse(body: unknown): DdbSheet {
  const envelope = body as { success?: unknown; data?: { serverMessage?: unknown } } | undefined
  if (envelope?.success === false) {
    const message = String(envelope.data?.serverMessage ?? '')
    throw /unauthori[sz]ed/i.test(message)
      ? new SheetUnavailable('private', message)
      : new SheetUnavailable('missing', message || 'D&D Beyond did not return the character')
  }
  const parsed = DdbSheet.safeParse(envelope?.data)
  if (!parsed.success)
    throw new SheetUnavailable(
      'format',
      `D&D Beyond's character format changed: ${parsed.error.issues
        .slice(0, 5)
        .map((issue) => `${issue.path.join('.')}: ${issue.message}`)
        .join('; ')}`,
    )
  return parsed.data
}

/** The character-service address of a sheet, from its dndbeyond.com/characters/<id> link. */
export function characterServiceUrl(sheetUrl: string): string | undefined {
  const characterId = /dndbeyond\.com\/(?:profile\/[^/]+\/)?characters\/(\d+)/u.exec(sheetUrl)?.[1]
  return characterId
    ? `https://character-service.dndbeyond.com/character/v5/character/${characterId}`
    : undefined
}

type Recharge = 'Short rest' | 'Long rest'
export type Uses = { uses: number; recharge: Recharge }

export type SheetSpell = {
  name: string
  level: number
  class: ClassKey
  /** Given by a feature rather than picked: prepared without counting against the limit. */
  granted: boolean
  /** Cast without a slot: at will, or a number of times per rest. */
  free?: 'at will' | Uses
  /** Given by a species trait, feat or background, not a class: its casting class is a guess. */
  via?: string
}

export type SheetFeature = {
  name: string
  from: 'class' | 'species' | 'feat' | 'option'
  /** The class level it comes at, for class features and feats taken at a class level. */
  level?: { class: ClassKey; level: number }
  uses?: Uses
}

/** A build as the sheet has it, totals summed, in the sheet's own names. */
export type SheetBuild = {
  species: string
  classes: { class: ClassKey; subclass?: string; level: number }[]
  scores: Record<AbilityId, number>
  maxHp: number
  saves: Partial<Record<AbilityId, 'proficient' | 'expert'>>
  skills: Partial<Record<(typeof SKILL_KEYS)[number], 'proficient' | 'expert'>>
  senses: Partial<Record<(typeof SENSE_KEYS)[number], number>>
  armor: (typeof ARMOR_KINDS)[number][]
  weaponKinds: ('simple' | 'martial')[]
  vehicles: ('land' | 'water')[]
  /** Single weapons and tools by the sheet's name, matched to library equipment later. */
  namedProficiencies: string[]
  languages: string[]
  spells: SheetSpell[]
  /** Spells an item lets the PC cast: items have no home on the build yet. */
  itemSpells: string[]
  features: SheetFeature[]
}

/** D&D Beyond's stat ids, 1 to 6, are Strength to Charisma. */
const ABILITY_BY_STAT: Record<number, AbilityId> = Object.fromEntries(
  ABILITY_KEYS.map((ability, index) => [index + 1, ability]),
)

const ABILITY_BY_NAME: Record<string, AbilityId> = {
  strength: 'str',
  dexterity: 'dex',
  constitution: 'con',
  intelligence: 'int',
  wisdom: 'wis',
  charisma: 'cha',
}

const ARMOR_BY_SUBTYPE: Record<string, (typeof ARMOR_KINDS)[number]> = {
  'light-armor': 'light',
  'medium-armor': 'medium',
  'heavy-armor': 'heavy',
  shields: 'shield',
}

/** customSenses ids. */
const SENSE_BY_ID: Record<number, (typeof SENSE_KEYS)[number]> = {
  1: 'blindsight',
  2: 'darkvision',
  3: 'tremorsense',
  4: 'truesight',
} as Record<number, (typeof SENSE_KEYS)[number]>

/** limitedUse.resetType: 1 short rest, 2 long rest. Dawn and other resets have no home. */
const RECHARGE: Record<number, Recharge> = { 1: 'Short rest', 2: 'Long rest' }

/** The componentTypeId of a class feature, which links feats and options to their class level. */
const CLASS_FEATURE_COMPONENT = 12168134

/** Sheet entries that are bookkeeping, not features a PC uses at the table. */
const BOOKKEEPING = [
  /^Core .+ Traits$/u,
  /^Ability Score (Improvements?|Increases?)$/u,
  /Subclass$/u,
  /^(Hit Points|Proficiencies|Equipment|Languages|Creature Type|Size|Speed|Age)$/u,
  /^Epic Boon$/u,
]

const isBookkeeping = (name: string) => BOOKKEEPING.some((pattern) => pattern.test(name))

const classKeyOf = (name: string): ClassKey => {
  const key = name.toLowerCase()
  if (!(CLASS_KEYS as readonly string[]).includes(key))
    throw new SheetUnavailable('format', `A class the build has no key for: ${name}`)
  return key as ClassKey
}

const proficiencyBonus = (level: number) => 2 + Math.floor((level - 1) / 4)
const modifierOf = (score: number) => Math.floor((score - 10) / 2)

/** Sums a sheet into its build: what the character sheet shows, in the sheet's names. */
export function readSheet(sheet: DdbSheet): SheetBuild {
  const equipped = new Set(
    sheet.inventory
      .filter((item) => item.equipped && (!item.definition.canAttune || item.isAttuned))
      .map((item) => item.definition.id),
  )
  // A class taken later trains no saves and no heavy armor, though the sheet lists its core traits
  // in full.
  const laterCoreTraits = new Set(
    sheet.classes
      .filter((entry) => !entry.isStartingClass)
      .flatMap((entry) => entry.classFeatures)
      .filter(({ definition }) => /^Core .+ Traits$|^Proficiencies$/u.test(definition.name))
      .map(({ definition }) => definition.id),
  )
  const onlyForStartingClass = (modifier: z.infer<typeof Modifier>) =>
    laterCoreTraits.has(modifier.componentId ?? Number.NaN) &&
    (modifier.subType === 'heavy-armor' || modifier.subType.endsWith('-saving-throws'))
  // An item's modifiers count only while it is equipped, and attuned if it needs to be.
  const modifiers = Object.entries(sheet.modifiers).flatMap(([source, list]) =>
    (list ?? []).filter((modifier) =>
      source === 'item'
        ? equipped.has(modifier.componentId ?? Number.NaN)
        : source !== 'class' || !onlyForStartingClass(modifier),
    ),
  )

  const classes = sheet.classes
    .toSorted((left, right) => Number(!!right.isStartingClass) - Number(!!left.isStartingClass))
    .map((entry) => ({
      id: entry.id,
      class: classKeyOf(entry.definition.name),
      subclass: entry.subclassDefinition?.name,
      level: entry.level,
      features: entry.classFeatures.map(({ definition }) => definition),
    }))
  const level = classes.reduce((sum, entry) => sum + entry.level, 0)

  const scores = {} as Record<AbilityId, number>
  for (const ability of ABILITY_KEYS) {
    const statId = ABILITY_KEYS.indexOf(ability) + 1
    const of = (list: DdbSheet['stats']) => list.find((stat) => stat.id === statId)?.value ?? 0
    const override = sheet.overrideStats.find((stat) => stat.id === statId)?.value
    const scoreModifiers = modifiers.filter(
      (modifier) => modifier.subType === `${nameOfAbility(ability)}-score`,
    )
    let score =
      of(sheet.stats) +
      of(sheet.bonusStats) +
      scoreModifiers
        .filter((modifier) => modifier.type === 'bonus')
        .reduce((sum, modifier) => sum + (modifier.value ?? 0), 0)
    for (const modifier of scoreModifiers)
      if (modifier.type === 'set') score = Math.max(score, modifier.value ?? 0)
    scores[ability] = override ?? score
  }

  const perLevelHp = modifiers
    .filter((modifier) => modifier.type === 'bonus' && modifier.subType === 'hit-points-per-level')
    .reduce((sum, modifier) => sum + (modifier.value ?? 0), 0)
  const maxHp =
    sheet.overrideHitPoints ??
    sheet.baseHitPoints +
      (modifierOf(scores.con) + perLevelHp) * level +
      (sheet.bonusHitPoints ?? 0)

  const saves: SheetBuild['saves'] = {}
  const skills: SheetBuild['skills'] = {}
  const armor = new Set<(typeof ARMOR_KINDS)[number]>()
  const weaponKinds = new Set<'simple' | 'martial'>()
  const vehicles = new Set<'land' | 'water'>()
  const named = new Set<string>()
  const languages = new Set<string>()
  const senses: SheetBuild['senses'] = {}

  const train = (subType: string, name: string, expert: boolean) => {
    const save = /^(\w+)-saving-throws$/u.exec(subType)?.[1]
    const skill = subType.replaceAll('-', '_')
    if (save && ABILITY_BY_NAME[save]) {
      const ability = ABILITY_BY_NAME[save]
      saves[ability] = expert ? 'expert' : (saves[ability] ?? 'proficient')
    } else if ((SKILL_KEYS as readonly string[]).includes(skill)) {
      const key = skill as (typeof SKILL_KEYS)[number]
      skills[key] = expert ? 'expert' : (skills[key] ?? 'proficient')
    } else if (expert) {
      // Expertise in a tool: our training lists have no expert tools.
      named.add(name)
    } else if (ARMOR_BY_SUBTYPE[subType]) armor.add(ARMOR_BY_SUBTYPE[subType])
    else if (subType === 'simple-weapons') weaponKinds.add('simple')
    else if (subType === 'martial-weapons') weaponKinds.add('martial')
    else if (subType === 'vehicles-land') vehicles.add('land')
    else if (subType === 'vehicles-water') vehicles.add('water')
    else if (!/-saving-throws$|^saving-throws$|^initiative$/u.test(subType)) named.add(name)
  }

  for (const modifier of modifiers) {
    const name = modifier.friendlySubtypeName ?? modifier.subType
    if (modifier.type === 'proficiency') train(modifier.subType, name, false)
    else if (modifier.type === 'expertise') train(modifier.subType, name, true)
    else if (modifier.type === 'language') languages.add(name)
    else if (
      (modifier.type === 'set-base' || modifier.type === 'sense') &&
      (SENSE_KEYS as readonly string[]).includes(modifier.subType) &&
      modifier.value
    ) {
      const sense = modifier.subType as (typeof SENSE_KEYS)[number]
      senses[sense] = Math.max(senses[sense] ?? 0, modifier.value)
    }
  }
  for (const custom of sheet.customProficiencies) {
    // customProficiencies type 3 is a language; the others are skills and tools by name.
    if (custom.type === 3) languages.add(custom.name)
    else {
      const subType = custom.name.toLowerCase().replaceAll(/[^a-z]+/gu, '-')
      train(subType, custom.name, custom.proficiencyLevel === 3)
    }
  }
  for (const custom of sheet.customSenses) {
    const sense = SENSE_BY_ID[custom.senseId]
    if (sense && custom.distance) senses[sense] = Math.max(senses[sense] ?? 0, custom.distance)
  }

  const featureOwner = new Map<number, { class: ClassKey; level: number }>()
  for (const entry of classes)
    for (const feature of entry.features)
      featureOwner.set(feature.id, { class: entry.class, level: feature.requiredLevel ?? 1 })
  const optionOwner = new Map<number, ClassKey>()
  for (const option of sheet.options.class ?? []) {
    const owner = featureOwner.get(option.componentId ?? Number.NaN)
    if (owner) optionOwner.set(option.definition.id, owner.class)
  }
  const ownerClass = (componentId?: number | null) =>
    featureOwner.get(componentId ?? Number.NaN)?.class ??
    optionOwner.get(componentId ?? Number.NaN) ??
    classes[0]!.class

  const usesOf = (limited: z.infer<typeof LimitedUse>): Uses | undefined => {
    const recharge = RECHARGE[limited?.resetType ?? 0]
    if (!limited || !recharge) return undefined
    let uses = limited.maxUses ?? 0
    const stat = ABILITY_BY_STAT[limited.statModifierUsesId ?? 0]
    if (stat) uses += modifierOf(scores[stat])
    if (limited.useProficiencyBonus)
      uses =
        limited.proficiencyBonusOperator === 2
          ? uses * proficiencyBonus(level)
          : uses + proficiencyBonus(level)
    return uses > 0 ? { uses, recharge } : undefined
  }

  const spells: SheetSpell[] = []
  const itemSpells: string[] = []
  const addSpell = (
    spell: z.infer<typeof CharacterSpell>,
    cls: ClassKey,
    granted: boolean,
    via?: string,
  ) => {
    const { name, level: spellLevel } = spell.definition
    if (spells.some((known) => known.name === name && known.class === cls)) return
    const limited = usesOf(spell.limitedUse)
    const free = spellLevel > 0 && spell.usesSpellSlot === false ? (limited ?? 'at will') : limited
    spells.push({
      name,
      level: spellLevel,
      class: cls,
      granted: granted || !!spell.alwaysPrepared,
      ...(free ? { free } : {}),
      ...(via ? { via } : {}),
    })
  }
  for (const list of sheet.classSpells) {
    const cls = classes.find((entry) => entry.id === list.characterClassId)?.class
    if (!cls) continue
    for (const spell of list.spells) addSpell(spell, cls, false)
  }
  for (const [source, list] of Object.entries(sheet.spells))
    for (const spell of list ?? []) {
      if (source === 'item') itemSpells.push(spell.definition.name)
      else
        addSpell(
          spell,
          ownerClass(spell.componentId),
          true,
          source === 'class' ? undefined : source === 'race' ? 'species' : source,
        )
    }

  const actionUses = new Map<number, Uses>()
  const actionUsesByName = new Map<string, Uses>()
  for (const action of Object.values(sheet.actions).flatMap((list) => list ?? [])) {
    const uses = usesOf(action.limitedUse)
    if (!uses) continue
    if (action.componentId) actionUses.set(action.componentId, uses)
    actionUsesByName.set(action.name, uses)
  }
  const usesFor = (featureId: number, name: string) =>
    actionUses.get(featureId) ?? actionUsesByName.get(name)

  const features: SheetFeature[] = []
  const addFeature = (feature: SheetFeature) => {
    // A feature taken again at a later level is printed `6: Expertise`.
    feature = { ...feature, name: feature.name.replace(/^\d+: /u, '') }
    if (isBookkeeping(feature.name) || features.some((other) => other.name === feature.name)) return
    features.push(feature)
  }
  for (const entry of classes)
    for (const feature of entry.features) {
      if (feature.hideInSheet || (feature.requiredLevel ?? 1) > entry.level) continue
      const uses = usesFor(feature.id, feature.name)
      addFeature({
        name: feature.name,
        from: 'class',
        level: { class: entry.class, level: feature.requiredLevel ?? 1 },
        ...(uses ? { uses } : {}),
      })
    }
  for (const { definition } of sheet.race.racialTraits) {
    if (definition.hideInSheet) continue
    const uses = usesFor(definition.id, definition.name)
    addFeature({ name: definition.name, from: 'species', ...(uses ? { uses } : {}) })
  }
  for (const feat of sheet.feats) {
    // Feats D&D Beyond uses to hold background bonuses and site settings start with `__`.
    if (feat.definition.categories?.some((category) => category.tagName?.startsWith('__'))) continue
    const taken =
      feat.componentTypeId === CLASS_FEATURE_COMPONENT
        ? featureOwner.get(feat.componentId ?? Number.NaN)
        : undefined
    const uses = usesFor(feat.definition.id, feat.definition.name)
    addFeature({
      name: feat.definition.name,
      from: 'feat',
      ...(taken ? { level: taken } : {}),
      ...(uses ? { uses } : {}),
    })
  }
  for (const option of [...(sheet.options.class ?? []), ...(sheet.options.race ?? [])])
    addFeature({ name: option.definition.name, from: 'option' })

  return {
    species: sheet.race.fullName,
    classes: classes.map(({ class: cls, subclass, level: classLevel }) => ({
      class: cls,
      ...(subclass ? { subclass } : {}),
      level: classLevel,
    })),
    scores,
    maxHp,
    saves,
    skills,
    senses,
    armor: [...armor],
    weaponKinds: [...weaponKinds],
    vehicles: [...vehicles],
    namedProficiencies: [...named],
    languages: [...languages],
    spells,
    itemSpells,
    features,
  }
}

function nameOfAbility(ability: AbilityId) {
  return Object.entries(ABILITY_BY_NAME).find(([, value]) => value === ability)![0]
}
