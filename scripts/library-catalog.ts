import { readFileSync, readdirSync } from 'node:fs'
import path from 'node:path'

import type { Plugin } from 'vite'

const ROOT = path.resolve(import.meta.dirname, '..')
const CATALOG_DIR = path.join(ROOT, 'src/lib/published-library-catalog')
const CATALOG_FILES = ['entries', 'monsters-a-f', 'monsters-g-p', 'monsters-q-z'].map((name) =>
  path.join(CATALOG_DIR, `${name}.json`),
)

const MONSTER_DIR = path.join(ROOT, 'src/data/library/monsters')

const INDEX = 'virtual:library-index'
const TYPE_INDEX = 'virtual:library-type/'
const DETAIL = 'virtual:library-detail/'
/** Printed-text words, one module for what players read and one for the DM's extra text. */
const WORDS = 'virtual:library-words/'
const NAMES = 'virtual:library-names'
const SPELL_WORDS = 'virtual:library-spell-words'

const SPELL_DIR = path.join(ROOT, 'src/data/library/spells')

type Section = { title: string; lines: string[] }
type Printing = { id: string; gm?: Section[]; player?: Section[]; [field: string]: unknown }
type Record = { type: string; slug: string; printings: Printing[]; [field: string]: unknown }

/** Detail modules group entries by type and first letter, so a page loads only a small part. */
function bucketOf({ type, slug }: Pick<Record, 'type' | 'slug'>) {
  return `${type}-${/^[a-z]/u.test(slug) ? slug[0] : '0'}`
}

/** Lowercase, accent-free, deduplicated words: what library search matches against. */
function words(texts: Iterable<string>) {
  const found = new Set<string>()
  for (const text of texts)
    for (const word of text
      .normalize('NFKD')
      .replaceAll(/\p{M}/gu, '')
      .toLowerCase()
      .split(/[^\p{L}\p{N}]+/u))
      if (word) found.add(word)
  return [...found].join(' ')
}

/**
 * The words of each typed magic item or piece of equipment, by key, read from one library
 * folder's string literals: a typed printing's rules live there, not in the catalog, and search
 * still finds them.
 */
function typedWords(folder: string) {
  const dir = path.join(ROOT, 'src/data/library', folder)
  const found = new Map<string, string[]>()
  for (const file of readdirSync(dir).filter(
    (name) => name.endsWith('.ts') && name !== '_index.ts',
  )) {
    const source = readFileSync(path.join(dir, file), 'utf8')
    for (const block of source.split(/\n {2}(?=[a-z0-9_]+: \{\n)/u).slice(1)) {
      const key = block.slice(0, block.indexOf(':'))
      const strings = [...block.matchAll(/'((?:[^'\\]|\\.)*)'|"((?:[^"\\]|\\.)*)"/gu)].map(
        (match) => match[1] ?? match[2] ?? '',
      )
      found.set(key, strings)
    }
  }
  return found
}

/** What the monster list groups a creature by: its challenge rating, type and habitats. */
type CreatureFacets = { cr?: string; type?: string; habitats?: string[] }

/**
 * Each typed monster's facets, by `publication/key`, read from the monster books' source text
 * (a reprint shares its book's facets), so the list can group creatures without loading the
 * 27 MB of stat blocks.
 */
function monsterFacets() {
  const found = new Map<string, CreatureFacets>()
  for (const file of readdirSync(MONSTER_DIR).filter(
    (name) => name.endsWith('.ts') && name !== '_index.ts',
  )) {
    const source = readFileSync(path.join(MONSTER_DIR, file), 'utf8')
    const publication = /^ {2}publication: refs\.publications\.([a-z0-9_]+),$/mu.exec(source)?.[1]
    if (!publication) continue
    const keys = [...source.matchAll(/^ {4}([a-z][a-z0-9_]*): \{$/gmu)]
    keys.forEach((match, index) => {
      const block = source.slice(match.index, keys[index + 1]?.index ?? source.length)
      const habitats = /^ {6}habitats: \[([^\]]*)\]/mu.exec(block)?.[1]
      const facets: CreatureFacets = {
        cr: /^ {8}cr: '([^']+)'/mu.exec(block)?.[1],
        type: /^ {8}type: '([a-z]+)'/mu.exec(block)?.[1],
        habitats: habitats
          ? [...habitats.matchAll(/'((?:[^'\\]|\\.)*)'|"((?:[^"\\]|\\.)*)"/gu)].map(
              (quoted) => quoted[1] ?? quoted[2] ?? '',
            )
          : undefined,
      }
      const reprints = /^ {6}reprintedIn: \[([^\]]*)\]/mu.exec(block)?.[1] ?? ''
      for (const holder of [
        publication,
        ...[...reprints.matchAll(/refs\.publications\.([a-z0-9_]+)/gu)].map(([, key]) => key),
      ])
        found.set(`${holder}/${match[1]}`, facets)
    })
  }
  return found
}

/** A library entry as the site-wide search lists it: `[type, slug, name, summary, DM only]`. */
type NameRow = [string, string, string, string, 0 | 1]
type Listed = { name: string; summary?: string; gmOnly?: boolean }

/** Each publication's short name by key: "SRD 5.2.1" rather than "System Reference Document 5.2.1". */
function publicationNames() {
  const source = readFileSync(path.join(ROOT, 'src/data/library/publications.ts'), 'utf8')
  return new Map(
    [...source.matchAll(/^ {2}([a-z0-9_]+): \{\n {4}name: '((?:[^'\\]|\\.)*)'/gmu)].map(
      ([, key = '', name = '']) => [
        key,
        name.replaceAll(/\\(.)/gu, '$1').replace('System Reference Document', 'SRD'),
      ],
    ),
  )
}

/** Each spell's key, name and "level, school, book" line, read from the spell books' source. */
function spellNames(): NameRow[] {
  const books = publicationNames()
  const rows: NameRow[] = []
  for (const file of readdirSync(SPELL_DIR).filter(
    (name) => name.endsWith('.ts') && name !== '_index.ts',
  )) {
    const source = readFileSync(path.join(SPELL_DIR, file), 'utf8')
    const publication = /^ {4}publication: refs\.publications\.([a-z0-9_]+),$/mu.exec(source)?.[1]
    const book = (publication && books.get(publication)) ?? ''
    for (const [, key = '', single, double, level, school] of source.matchAll(
      /^ {2}([a-z0-9_]+): \{\n {4}name: (?:'((?:[^'\\]|\\.)*)'|"((?:[^"\\]|\\.)*)"),\n {4}level: (\d+),\n {4}school: '([a-z]+)'/gmu,
    ))
      rows.push([
        'spells',
        key,
        (single ?? double ?? '').replaceAll(/\\(.)/gu, '$1'),
        [`${level === '0' ? 'Cantrip' : `Level ${level}`} ${school}`, book]
          .filter(Boolean)
          .join(' · '),
        0,
      ])
  }
  return rows
}

/**
 * A module whose default export is `value`. Large data parses much faster through `JSON.parse`
 * than as a JavaScript literal, which matters on phones for these megabyte-sized modules.
 */
const jsonModule = (value: unknown) =>
  `export default JSON.parse(${JSON.stringify(JSON.stringify(value))})\n`

const sectionText = (sections: Section[] = []) =>
  sections.flatMap(({ title, lines }) => [title, ...lines])

function build() {
  const records = CATALOG_FILES.flatMap(
    (file) => JSON.parse(readFileSync(file, 'utf8')) as Record[],
  )
  const details = new Map<string, Map<string, unknown>>()
  const search: { player: [string, string][]; dm: [string, string][] } = { player: [], dm: [] }
  const typedItems = typedWords('magic-items')
  const typedEquipment = typedWords('equipment')
  const facets = monsterFacets()
  const creatureOf = (printings: Printing[]) => {
    for (const { typed } of printings) {
      const ref = typed as { monster?: { key: string }; publication: { key: string } } | undefined
      const found = ref?.monster && facets.get(`${ref.publication.key}/${ref.monster.key}`)
      if (found) return found
    }
    return undefined
  }
  const typedText = (printings: Printing[]) =>
    printings.flatMap(({ typed }) => {
      const ref = typed as { magicItem?: { key: string }; equipment?: { key: string } } | undefined
      if (ref?.magicItem) return typedItems.get(ref.magicItem.key) ?? []
      if (ref?.equipment) return typedEquipment.get(ref.equipment.key) ?? []
      return []
    })
  const index = records.map((record) => {
    // Rules stay whole in the index: rules text links to them from every library page.
    if (record.type === 'rules') return record
    const bucket = bucketOf(record)
    const sections = details.get(bucket) ?? new Map<string, unknown>()
    sections.set(
      record.slug,
      Object.fromEntries(record.printings.map(({ id, gm, player }) => [id, { gm, player }])),
    )
    details.set(bucket, sections)
    const entryPath = `${record.type}/${record.slug}`
    // What the entry is filed under travels with its words, so full-text search needs no
    // browsing index: its groups and its printings' books and variants.
    const filed = [
      ...((record.groups as string[] | undefined) ?? [record.group as string]),
      ...record.printings.flatMap(({ label, variantName }) => [
        label as string,
        (variantName as string | undefined) ?? '',
      ]),
    ]
    search.player.push([
      entryPath,
      words([
        ...filed,
        ...record.printings.flatMap(({ player }) => sectionText(player)),
        ...typedText(record.printings),
      ]),
    ])
    const gm = words(record.printings.flatMap(({ gm: text }) => sectionText(text)))
    if (gm) search.dm.push([entryPath, gm])
    const creature = record.type === 'monsters' ? creatureOf(record.printings) : undefined
    return {
      ...record,
      ...(creature && { creature }),
      printings: record.printings.map(({ gm: _, player: __, ...printing }) => printing),
    }
  })
  return { index, details, search }
}

/**
 * Serves the published library catalog as small modules instead of importing its 35 MB of JSON:
 * an index for browsing (the rules, and one module per other type, loaded by the pages that show
 * that type), the words search matches (loaded once someone searches), and per-type, per-letter
 * detail modules loaded with the entry page. Neither the dev server nor the browser has to hold the whole catalog.
 */
export function libraryCatalogPlugin(): Plugin {
  let cache: ReturnType<typeof build> | undefined
  const catalog = () => (cache ??= build())

  return {
    name: 'library-catalog',
    resolveId(id) {
      return id === INDEX ||
        id.startsWith(WORDS) ||
        id === NAMES ||
        id === SPELL_WORDS ||
        id.startsWith(DETAIL) ||
        id.startsWith(TYPE_INDEX)
        ? '\0' + id
        : undefined
    },
    load(id) {
      if (id === '\0' + INDEX) {
        for (const file of CATALOG_FILES) this.addWatchFile(file)
        const { index, details } = catalog()
        const types = [...new Set(index.map(({ type }) => type))]
        const playerTypes = types.filter((type) =>
          index.some((record) => record.type === type && !(record as { gmOnly?: boolean }).gmOnly),
        )
        const loaders = [...details.keys()]
          .toSorted()
          .map((bucket) => `  ${JSON.stringify(bucket)}: () => import('${DETAIL}${bucket}'),`)
        const typeLoaders = types
          .filter((type) => type !== 'rules')
          .map((type) => `  ${JSON.stringify(type)}: () => import('${TYPE_INDEX}${type}'),`)
        // Rules stay in this module: rules text links to them from every library page.
        const rules = index.filter(({ type }) => type === 'rules')
        return [
          `export const types = ${JSON.stringify(types)}`,
          `export const playerTypes = ${JSON.stringify(playerTypes)}`,
          `export const rules = ${JSON.stringify(rules)}`,
          `export const indexLoaders = {\n${typeLoaders.join('\n')}\n}`,
          `export const detailLoaders = {\n${loaders.join('\n')}\n}`,
          `export const loadPlayerWords = () => import('${WORDS}player')`,
          `export const loadDmWords = () => import('${WORDS}dm')`,
          '',
        ].join('\n')
      }
      if (id.startsWith('\0' + TYPE_INDEX)) {
        for (const file of CATALOG_FILES) this.addWatchFile(file)
        const type = id.slice(TYPE_INDEX.length + 1)
        // The creature list groups by facets read from the monster books.
        if (type === 'monsters')
          for (const file of readdirSync(MONSTER_DIR))
            this.addWatchFile(path.join(MONSTER_DIR, file))
        const records = catalog().index.filter((record) => record.type === type)
        return jsonModule(records)
      }
      if (id === '\0' + SPELL_WORDS) {
        for (const file of readdirSync(SPELL_DIR)) this.addWatchFile(path.join(SPELL_DIR, file))
        const rows = [...typedWords('spells')].map(([key, strings]) => [key, words(strings)])
        return jsonModule(rows)
      }
      if (id === '\0' + NAMES) {
        for (const file of CATALOG_FILES) this.addWatchFile(file)
        for (const file of readdirSync(SPELL_DIR)) this.addWatchFile(path.join(SPELL_DIR, file))
        const rows = catalog().index.map((record): NameRow => {
          const { name, summary, gmOnly } = record as unknown as Listed
          return [record.type, record.slug, name, summary ?? '', gmOnly ? 1 : 0]
        })
        return jsonModule([...rows, ...spellNames()])
      }
      if (id.startsWith('\0' + WORDS)) {
        for (const file of CATALOG_FILES) this.addWatchFile(file)
        const audience = id.slice(WORDS.length + 1) === 'dm' ? 'dm' : 'player'
        return jsonModule(catalog().search[audience])
      }
      if (id.startsWith('\0' + DETAIL)) {
        for (const file of CATALOG_FILES) this.addWatchFile(file)
        const bucket = id.slice(DETAIL.length + 1)
        return jsonModule(Object.fromEntries(catalog().details.get(bucket) ?? []))
      }
      return undefined
    },
    watchChange(id) {
      if (CATALOG_FILES.includes(id) || id.startsWith(MONSTER_DIR + path.sep)) cache = undefined
      // Spell names and words are read fresh on each load, so a spell change needs no reset.
    },
  }
}

export { bucketOf as libraryDetailBucket }
