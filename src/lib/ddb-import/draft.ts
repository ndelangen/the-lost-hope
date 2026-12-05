import { CLASS_NAMES, type ClassKey } from '#/definitions/character-class'
import type { RecordEdit } from '#/lib/dev-records'

import type { SheetBuild, SheetFeature, SheetSpell, Uses } from './sheet'

/**
 * Turns a D&D Beyond build into a draft for one PC's data: field edits for what the sheet owns
 * (class levels, ability scores, max HP, saves, skills, senses, training, known spells, limited
 * uses), in the form the dev write-back saves (`POST /__dev/records`), and the lists the DM reviews
 * beside them. What we wrote by hand stays: ability text, icons, timing, effects, an ability's
 * link to its spell, hand-given free casts, and languages learnt in play.
 */

type Ref<K extends string = string> = { ref: K; key: string }

/** A library entry the import can match a sheet name to. */
export type CatalogEntry = { key: string; name: string; book: string }
export type Catalog = {
  spells: readonly (CatalogEntry & { level: number })[]
  equipment: readonly (CatalogEntry & { category: string })[]
}

type BuildSpell = {
  spell: Ref<'spell'>
  class: ClassKey
  alwaysPrepared?: true
  free?: SheetSpell['free']
  ability?: string
}

/** The PC record as `readRecord` gives it: plain values, refs as `{ ref, key }`. */
type PcRecord = {
  name?: string
  classes?: { class: ClassKey; subclass?: string; level?: number }[]
  level?: number
  languages?: string[]
  stats?: {
    scores?: Record<string, number>
    maxHp?: number
    saves?: Record<string, string>
    skills?: Record<string, string>
    senses?: Record<string, number>
    proficiencies?: Record<string, (string | Ref)[]>
    spells?: BuildSpell[]
    abilities?: {
      key: string
      name: string
      uses?: number
      recharge?: string
      [field: string]: unknown
    }[]
  }
}

/** A feature or spell new on the sheet: an agent (or the DM) writes its rules text and icon. */
export type ToWrite = {
  kind: 'feature' | 'spell'
  name: string
  /** Where it comes from, e.g. `Warlock 6` or `feat`. */
  source: string
  uses?: Uses
  /** The library spell it is, for a spell. */
  spell?: Ref<'spell'>
}

export type ImportDraft = {
  edits: RecordEdit[]
  /** One line for each change the edits make, for the review. */
  changes: string[]
  toWrite: ToWrite[]
  /** On the sheet before this level, never written out as an ability. Nothing to do unless wanted. */
  unwritten: string[]
  /** Sheet names with no library entry: add the entry, then import again. */
  unmatched: { spells: string[]; proficiencies: string[] }
  /** On the sheet with no home on the build yet. */
  notImported: string[]
  /** Kept from our data although the sheet lacks them. */
  kept: string[]
}

/** A draft for one PC, with its data file's diff, as the CLI prints it and the review page shows it. */
export type PcImportDraft = ImportDraft & {
  pc: { key: string; name: string; file: string }
  /** The PC's data file as the draft would save it, against the file now, as a unified diff. */
  diff: string
}

const BOOK_ORDER = ['srd_5_2_1', 'srd_5_1']

/** A name as the matcher compares it: case, accents, apostrophes and punctuation ignored. */
export function normalName(name: string): string {
  return name
    .normalize('NFKD')
    .replaceAll(/[̀-ͯ]/gu, '')
    .toLowerCase()
    .replaceAll(/['’]/gu, '')
    .replaceAll(/[^a-z0-9]+/gu, ' ')
    .trim()
}

/**
 * Names to try for a sheet name: as printed, without a wizard's name the 2024 rules dropped
 * (`Tasha's Hideous Laughter`), and turned around a comma (`Crossbow, Hand`).
 */
function spellings(name: string): string[] {
  const names = [name, name.replace(/^[A-Z][\w-]*['’]s\s+/u, '')]
  const comma = /^([^,]+),\s*(.+)$/u.exec(name)
  if (comma) names.push(`${comma[2]} ${comma[1]}`)
  return [...new Set(names.map(normalName))]
}

const bookRank = (book: string) => {
  const rank = BOOK_ORDER.indexOf(book)
  return rank === -1 ? BOOK_ORDER.length : rank
}

/** The best library entry for a sheet name: the build's own choice first, then the newest SRD. */
function match<T extends CatalogEntry>(
  name: string,
  entries: readonly T[],
  fits: (entry: T) => boolean,
  preferred: ReadonlySet<string>,
): T | undefined {
  for (const spelling of spellings(name)) {
    const found = entries
      .filter((entry) => normalName(entry.name) === spelling && fits(entry))
      .toSorted(
        (left, right) =>
          Number(preferred.has(right.key)) - Number(preferred.has(left.key)) ||
          bookRank(left.book) - bookRank(right.book),
      )
    if (found[0]) return found[0]
  }
  return undefined
}

const keys = (value: object) =>
  Object.keys(value).filter((key) => (value as Record<string, unknown>)[key] !== undefined)

function equal(left: unknown, right: unknown): boolean {
  if (left === right) return true
  if (typeof left !== 'object' || typeof right !== 'object' || !left || !right) return false
  if (Array.isArray(left) !== Array.isArray(right)) return false
  const leftKeys = keys(left)
  return (
    leftKeys.length === keys(right).length &&
    leftKeys.every((key) =>
      equal((left as Record<string, unknown>)[key], (right as Record<string, unknown>)[key]),
    )
  )
}

/** Keeps the build's order for what both have, and adds the sheet's new entries at the end. */
function merged<T>(existing: readonly T[] | undefined, imported: readonly T[]): T[] {
  const kept = (existing ?? []).filter((item) => imported.some((other) => equal(item, other)))
  return [...kept, ...imported.filter((item) => !kept.some((other) => equal(item, other)))]
}

const refKey = (value: string | Ref) => (typeof value === 'string' ? value : value.key)
const show = (value: unknown) =>
  value === undefined ? 'none' : typeof value === 'string' ? value : JSON.stringify(value)
const usesLabel = (uses: Uses) => `${uses.uses}/${uses.recharge.toLowerCase()}`
const freeLabel = (free: SheetSpell['free']) =>
  free === undefined ? 'none' : free === 'at will' ? 'at will' : usesLabel(free)

/** Collects edits and their review lines. */
class Edits {
  readonly edits: RecordEdit[] = []
  readonly changes: string[] = []

  set(path: (string | number)[], value: unknown, expected: unknown, change: string) {
    if (equal(value, expected)) return
    this.edits.push({ op: 'set', path, value, expected })
    this.changes.push(change)
  }

  remove(path: (string | number)[], expected: unknown, change: string) {
    if (expected === undefined) return
    this.edits.push({ op: 'remove', path, expected })
    this.changes.push(change)
  }

  /**
   * Edits a keyed record field by field, so the file keeps its layout: a missing record is set
   * whole, an emptied one removed.
   */
  record(
    path: string[],
    existing: Record<string, unknown> | undefined,
    imported: Record<string, unknown>,
    label: string,
  ) {
    const empty = Object.keys(imported).length === 0
    if (!existing) {
      if (!empty) this.set(path, imported, undefined, `${label}: ${describe(imported)}`)
      return
    }
    if (empty) return this.remove(path, existing, `${label}: all removed`)
    for (const [key, value] of Object.entries(imported))
      this.set(
        [...path, key],
        value,
        existing[key],
        `${label} ${key}: ${show(existing[key])} → ${show(value)}`,
      )
    for (const [key, value] of Object.entries(existing))
      if (!(key in imported)) this.remove([...path, key], value, `${label} ${key}: removed`)
  }

  /**
   * Edits a list element by element: changed ones in place, gone ones removed from the end back,
   * new ones added at the end, as the write-back takes them.
   */
  list<T>(
    path: (string | number)[],
    existing: readonly T[] | undefined,
    next: readonly { at?: number; value: T; change?: string }[],
    removed: readonly { at: number; change: string }[],
  ) {
    if (!existing) {
      const values = next.map(({ value }) => value)
      if (values.length > 0)
        this.set(path, values, undefined, next.map(({ change }) => change).join('; '))
      return
    }
    for (const { at, value, change } of next)
      if (at !== undefined) this.set([...path, at], value, existing[at], change ?? '')
    for (const { at, change } of removed.toSorted((left, right) => right.at - left.at))
      this.remove([...path, at], existing[at], change)
    let length = existing.length - removed.length
    for (const { at, value, change } of next)
      if (at === undefined) this.set([...path, length++], value, undefined, change ?? '')
  }
}

const describe = (value: Record<string, unknown>) =>
  Object.entries(value)
    .map(([key, item]) => `${key} ${show(item)}`)
    .join(', ')

/** Every string in a value: the words an ability's text and effects use. */
function wordsIn(value: unknown, found: string[] = []): string[] {
  if (typeof value === 'string') found.push(value)
  else if (Array.isArray(value)) for (const item of value) wordsIn(item, found)
  else if (value && typeof value === 'object')
    for (const item of Object.values(value)) wordsIn(item, found)
  return found
}

const slug = (name: string) => normalName(name).replaceAll(' ', '-')

/** The build's limited ability a sheet feature is: by name or by key. */
function abilityFor(
  abilities: NonNullable<PcRecord['stats']>['abilities'],
  name: string,
): number | undefined {
  const index = (abilities ?? []).findIndex(
    (ability) =>
      normalName(ability.name) === normalName(name) ||
      ability.key === slug(name) ||
      (ability.key === 'spellcasting' && /^(Spellcasting|Pact Magic)$/u.test(name)),
  )
  return index === -1 ? undefined : index
}

/** Drafts the import of a sheet's build into one PC's data. */
export function draftImport(record: PcRecord, sheet: SheetBuild, catalog: Catalog): ImportDraft {
  const stats = record.stats
  if (!stats)
    throw new Error(
      `${record.name ?? 'This PC'} has no stat block yet. Write one (AC, size, type, speed) first; the import fills in the rest.`,
    )
  const out = new Edits()
  const kept: string[] = []
  const notImported: string[] = []

  // Class levels and subclasses. The character level, hit dice and slots derive from these.
  const before = new Map((record.classes ?? []).map((entry) => [entry.class, entry.level ?? 0]))
  const classes = record.classes
  out.list(
    ['classes'],
    classes,
    sheet.classes.map((entry) => {
      const at = classes?.findIndex((existing) => existing.class === entry.class)
      const existing = at === undefined || at === -1 ? undefined : classes![at]
      const name = CLASS_NAMES[entry.class]
      return {
        ...(existing ? { at } : {}),
        value: { ...existing, ...entry },
        change: existing
          ? [
              existing.level !== entry.level
                ? `${name} level ${show(existing.level)} → ${entry.level}`
                : '',
              entry.subclass && existing.subclass !== entry.subclass
                ? `${name} subclass ${show(existing.subclass)} → ${entry.subclass}`
                : '',
            ]
              .filter(Boolean)
              .join('; ')
          : `New class: ${name} ${entry.level}${entry.subclass ? ` (${entry.subclass})` : ''}`,
      }
    }),
    (classes ?? []).flatMap((entry, at) =>
      sheet.classes.some((other) => other.class === entry.class)
        ? []
        : [{ at, change: `Class removed: ${CLASS_NAMES[entry.class]}` }],
    ),
  )
  if (record.level !== undefined)
    out.remove(['level'], record.level, `Character level now comes from the class levels`)

  for (const [ability, score] of Object.entries(sheet.scores))
    out.set(
      ['stats', 'scores', ability],
      score,
      stats.scores?.[ability],
      `${ability.toUpperCase()} ${show(stats.scores?.[ability])} → ${score}`,
    )
  out.set(
    ['stats', 'maxHp'],
    sheet.maxHp,
    stats.maxHp,
    `Max HP ${show(stats.maxHp)} → ${sheet.maxHp}`,
  )
  out.record(['stats', 'saves'], stats.saves, sheet.saves, 'Save')
  out.record(['stats', 'skills'], stats.skills, sheet.skills, 'Skill')
  out.record(['stats', 'senses'], stats.senses, sheet.senses, 'Sense')

  // Training: armour and weapon kinds as the sheet has them, single weapons and tools as library refs.
  const existingTraining = stats.proficiencies
  const preferredEquipment = new Set(
    Object.values(existingTraining ?? {})
      .flat()
      .map(refKey),
  )
  const weapons: (string | Ref)[] = [...sheet.weaponKinds]
  const tools: Ref[] = []
  const unmatchedTraining: string[] = []
  for (const name of sheet.namedProficiencies) {
    const found = match(
      name,
      catalog.equipment,
      (entry) => entry.category === 'Weapon' || entry.category === 'Tool',
      preferredEquipment,
    )
    if (!found) unmatchedTraining.push(name)
    else if (found.category === 'Weapon') weapons.push({ ref: 'equipment', key: found.key })
    else tools.push({ ref: 'equipment', key: found.key })
  }
  const training: Record<string, unknown[]> = {}
  for (const [field, values] of [
    ['armor', sheet.armor],
    ['weapons', weapons],
    ['tools', tools],
    ['vehicles', sheet.vehicles],
  ] as const) {
    const list = merged(existingTraining?.[field] as unknown[] | undefined, values as unknown[])
    if (list.length > 0) training[field] = list
  }
  if (!existingTraining) {
    if (Object.keys(training).length > 0)
      out.set(['stats', 'proficiencies'], training, undefined, `Training: ${describe(training)}`)
  } else
    for (const field of ['armor', 'weapons', 'tools', 'vehicles']) {
      const value = training[field]
      const old = existingTraining[field]
      const names = (list?: unknown[]) => (list ?? []).map((item) => refKey(item as string | Ref))
      if (value === undefined)
        out.remove(['stats', 'proficiencies', field], old, `Training ${field}: removed`)
      else
        out.set(
          ['stats', 'proficiencies', field],
          value,
          old,
          `Training ${field}: ${names(old).join(', ') || 'none'} → ${names(value).join(', ')}`,
        )
    }

  // Languages are added, never taken away: the party learns some in play, off the sheet.
  const languages = record.languages ?? []
  const newLanguages = sheet.languages.filter(
    (language) => !languages.some((known) => normalName(known) === normalName(language)),
  )
  if (!record.languages && newLanguages.length > 0)
    out.set(['languages'], newLanguages, undefined, `Languages: ${newLanguages.join(', ')}`)
  else
    newLanguages.forEach((language, offset) =>
      out.set(
        ['languages', languages.length + offset],
        language,
        undefined,
        `Language added: ${language}`,
      ),
    )
  for (const language of languages)
    if (!sheet.languages.some((other) => normalName(other) === normalName(language)))
      kept.push(`Language ${language} (not on the sheet)`)

  // Spells: the sheet owns which spells the PC knows; the ability that writes each out is ours.
  const buildSpells = stats.spells ?? []
  const spellNames = new Map(catalog.spells.map((entry) => [entry.key, entry]))
  const preferredSpells = new Set(buildSpells.map((entry) => entry.spell.key))
  const unmatchedSpells: string[] = []
  const toWrite: ToWrite[] = []
  const claimed = new Set<number>()
  const nextSpells: { at?: number; value: BuildSpell; change: string }[] = []
  for (const spell of sheet.spells) {
    const found = match(
      spell.name,
      catalog.spells,
      (entry) => entry.level === spell.level,
      preferredSpells,
    )
    if (!found) {
      unmatchedSpells.push(
        `${spell.name} (${spell.level === 0 ? 'cantrip' : `level ${spell.level}`}, ${CLASS_NAMES[spell.class]})`,
      )
      continue
    }
    const at = buildSpells.findIndex(
      (entry, index) =>
        !claimed.has(index) && entry.spell.key === found.key && entry.class === spell.class,
    )
    const existing = at === -1 ? undefined : buildSpells[at]
    if (at !== -1) claimed.add(at)
    // A cantrip is never prepared, so whether it is "always prepared" is left as written.
    const alwaysPrepared = spell.level === 0 ? existing?.alwaysPrepared : spell.granted || undefined
    const free = spell.free ?? existing?.free
    const value: BuildSpell = {
      spell: { ref: 'spell', key: found.key },
      class: spell.class,
      ...(alwaysPrepared ? { alwaysPrepared } : {}),
      ...(free ? { free } : {}),
      ...(existing?.ability ? { ability: existing.ability } : {}),
    }
    if (existing) {
      const notes = [
        existing.alwaysPrepared !== value.alwaysPrepared
          ? `always prepared ${value.alwaysPrepared ? 'yes' : 'no'}`
          : '',
        !equal(existing.free, value.free) ? `free casts ${freeLabel(value.free)}` : '',
      ].filter(Boolean)
      nextSpells.push({ at, value, change: `Spell ${found.name}: ${notes.join(', ')}` })
    } else {
      nextSpells.push({
        value,
        change: `Spell added: ${found.name} (${CLASS_NAMES[spell.class]}${value.alwaysPrepared ? ', always prepared' : ''}${free ? `, free ${freeLabel(free)}` : ''}${spell.via ? `; from a ${spell.via}, so check its casting class` : ''})`,
      })
      toWrite.push({
        kind: 'spell',
        name: found.name,
        source: CLASS_NAMES[spell.class],
        spell: value.spell,
      })
    }
  }
  const removedSpells = buildSpells.flatMap((entry, at) => {
    if (claimed.has(at)) return []
    const name = spellNames.get(entry.spell.key)?.name ?? entry.spell.key
    return [
      {
        at,
        change: `Spell removed: ${name}${entry.ability ? ` (its ability \`${entry.ability}\` stays; delete it by hand if it should go)` : ''}`,
      },
    ]
  })
  out.list(['stats', 'spells'], stats.spells, nextSpells, removedSpells)
  if (sheet.itemSpells.length > 0)
    notImported.push(
      `Spells from items: ${sheet.itemSpells.join(', ')} (items have no home on the build yet)`,
    )

  // Features: limited uses update on the abilities that write them out; new ones are listed.
  const abilities = stats.abilities ?? []
  const words = normalName(wordsIn(abilities).join(' | '))
  const spellsKnown = new Set(
    [
      ...buildSpells.map((entry) => spellNames.get(entry.spell.key)?.name ?? ''),
      ...sheet.spells.map((spell) => spell.name),
    ].map(normalName),
  )
  const accountedFor = (feature: SheetFeature) => {
    const name = normalName(feature.name)
    return (
      abilityFor(abilities, feature.name) !== undefined ||
      words.includes(name) ||
      spellsKnown.has(name) ||
      name in sheet.senses ||
      sheet.languages.some((language) => normalName(language) === name) ||
      (name === 'expertise' && Object.values(sheet.skills).includes('expert'))
    )
  }
  const unwritten: string[] = []
  for (const feature of sheet.features) {
    const at = abilityFor(abilities, feature.name)
    if (at !== undefined && feature.uses) {
      const ability = abilities[at]!
      out.set(
        ['stats', 'abilities', at, 'uses'],
        feature.uses.uses,
        ability.uses,
        `${ability.name} uses ${show(ability.uses)} → ${feature.uses.uses}`,
      )
      if (!ability.recharge?.startsWith(feature.uses.recharge))
        out.set(
          ['stats', 'abilities', at, 'recharge'],
          feature.uses.recharge,
          ability.recharge,
          `${ability.name} recharge ${show(ability.recharge)} → ${feature.uses.recharge}`,
        )
    }
    if (accountedFor(feature)) continue
    const gained = feature.level
    const source = gained ? `${CLASS_NAMES[gained.class]} ${gained.level}` : feature.from
    if (gained && gained.level > (before.get(gained.class) ?? 0))
      toWrite.push({
        kind: 'feature',
        name: feature.name,
        source,
        ...(feature.uses ? { uses: feature.uses } : {}),
      })
    else unwritten.push(`${feature.name} (${source})`)
  }

  return {
    edits: out.edits,
    changes: out.changes,
    toWrite,
    unwritten,
    unmatched: { spells: unmatchedSpells, proficiencies: unmatchedTraining },
    notImported,
    kept,
  }
}

/**
 * The brief for an agent that writes a new feature or spell as an ability: the hook for the
 * import's "an agent writes the text and icon" step. The draft lists these; nothing runs one yet.
 */
export function abilityBrief(pc: string, entry: ToWrite): string {
  return [
    `Write the ${entry.kind} "${entry.name}" (${entry.source}) as an ability on ${pc}'s stat block in src/data/pcs.`,
    entry.spell
      ? `It is the library spell \`libraryRefs.spells.${entry.spell.key}\`: give the ability a key and set that key as the spell's \`ability\`.`
      : '',
    entry.uses
      ? `It has ${entry.uses.uses} uses, back on a ${entry.uses.recharge.toLowerCase()}: set \`uses\` and \`recharge\`.`
      : '',
    'Rules text in the player’s voice, short; rules terms as `refs.rules.*`; an icon from `bun run icons:search`. Follow src/data/AGENTS.md.',
  ]
    .filter(Boolean)
    .join(' ')
}
