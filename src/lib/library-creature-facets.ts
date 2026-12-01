/**
 * The facets the creature list sorts and filters by: a creature's challenge rating, type and
 * habitats, read from its typed stat block or, for a creature without one, its printed group.
 */

/** What a creature's catalog record says that the facets read. */
export type FacetedCreature = {
  group: string
  creature?: { cr?: string; type?: string; habitats?: readonly string[] }
}

export const NO_CR = 'No challenge rating'
const OTHER_TYPE = 'Other'
const NO_HABITAT = 'No habitat listed'
const OTHER_HABITAT = 'Other places'

const CREATURE_TYPES = [
  'aberration',
  'beast',
  'celestial',
  'construct',
  'dragon',
  'elemental',
  'fey',
  'fiend',
  'giant',
  'humanoid',
  'monstrosity',
  'ooze',
  'plant',
  'undead',
] as const

/** Older editions' words for what fifth edition calls these types. */
const OLDER_TYPES: Readonly<Record<string, (typeof CREATURE_TYPES)[number]>> = {
  'magical beast': 'monstrosity',
  animal: 'beast',
  vermin: 'beast',
  swarm: 'beast',
  dinosaur: 'beast',
  golem: 'construct',
  demon: 'fiend',
  devil: 'fiend',
  angel: 'celestial',
}

const capitalize = (word: string) => word.charAt(0).toUpperCase() + word.slice(1)

/** The fifth-edition type an older or untidy printed group names, by the first one it names. */
function typeFromPrinted(printed: string) {
  const text = printed.toLowerCase()
  let best: { at: number; type: string } | undefined
  for (const [word, named] of [
    ...CREATURE_TYPES.map((type) => [type, type] as const),
    ...Object.entries(OLDER_TYPES),
  ]) {
    const at = text.search(new RegExp(`\\b${word}`, 'u'))
    if (at >= 0 && (!best || at < best.at)) best = { at, type: named }
  }
  return best?.type
}

/** The habitats the Monster Manual names, and the words that put a printed habitat in one. */
const HABITATS: readonly [string, RegExp][] = [
  ['Anywhere', /^any$|^anywhere$/u],
  [
    'Planar',
    /plan(e|ar)|feywild|shadowfell|abyss|\bhells?\b|avernus|astral|wildspace|mechanus|limbo|sigil|celestia|elysium|ysgard|gehenna|far realm|outlands|nether|emerald dream|ethereal|elemental|shadow realm/u,
  ],
  ['Arctic', /arctic|\bice\b|icewind|tundra|snow|frozen|glacier|\bcold\b/u],
  ['Coastal', /coast|beach|shore|island/u],
  ['Swamp', /swamp|marsh|wetland|\bbogs?\b|\bfens?\b/u],
  ['Desert', /desert|badland|wasteland|dune|\bsands?\b/u],
  ['Mountain', /mountain|volcan|\bpeaks?\b/u],
  ['Hill', /\bhills?\b/u],
  [
    'Underdark',
    /underdark|underground|cave|cavern|tunnel|burrow|\bmines?\b|underworld|netherdeep|khyber/u,
  ],
  ['Underwater', /underwater|ocean|\bseas?\b|lake|river|freshwater|aquatic/u],
  ['Forest', /forest|wood|jungle|grove/u],
  ['Grassland', /grassland|plains?\b|savann?a|farm|field|prairie|meadow/u],
  ['Urban', /urban|city|cities|settlement|village|town|sewer|cellar/u],
  ['Ruins and dungeons', /ruin|dungeon|tomb|crypt|castle|temple|graveyard|catacomb/u],
]

/** The Monster Manual habitats printed ones fall in; "other places" only when none does. */
function habitatsOf(printed: readonly string[]) {
  const found = new Set(
    printed.flatMap((habitat) => {
      const text = habitat.toLowerCase()
      return HABITATS.filter(([, words]) => words.test(text))
        .slice(0, 1)
        .map(([name]) => name)
    }),
  )
  return found.size ? [...found] : [OTHER_HABITAT]
}

/** A challenge rating as a number, for ordering: "1/8" is 0.125. */
function crValue(cr: string) {
  const [top, bottom] = cr.split('/')
  return bottom ? Number(top) / Number(bottom) : Number(cr)
}

/** The challenge-rating heading a creature sits under, such as "CR 1/4". */
export function creatureCr({ creature }: FacetedCreature) {
  return creature?.cr ? 'CR ' + creature.cr : NO_CR
}

/** A creature's fifth-edition type, such as "Undead", or "Other". */
export function creatureType({ creature, group }: FacetedCreature) {
  const type = creature?.type ?? typeFromPrinted(group)
  return type ? capitalize(type) : OTHER_TYPE
}

/** The Monster Manual habitats a creature lives in. */
export function creatureHabitats({ creature }: FacetedCreature) {
  return creature?.habitats?.length ? habitatsOf(creature.habitats) : [NO_HABITAT]
}

const CATCH_ALLS = [NO_CR, OTHER_TYPE, NO_HABITAT, OTHER_HABITAT]

/**
 * Facet values in reading order: challenge ratings low to high (or high to low when
 * `descending`), catch-alls last either way.
 */
export function compareCreatureFacets(left: string, right: string, descending = false) {
  const rank = (value: string) => CATCH_ALLS.indexOf(value) + 1
  if (rank(left) || rank(right)) return rank(left) - rank(right)
  const order = descending ? -1 : 1
  if (left.startsWith('CR ') && right.startsWith('CR '))
    return order * (crValue(left.slice(3)) - crValue(right.slice(3)))
  return order * left.localeCompare(right)
}

/** How the creature list can be sorted: by challenge rating either way, or by name. */
export const creatureSorts = {
  cr: 'Challenge rating, low to high',
  'cr-desc': 'Challenge rating, high to low',
  name: 'Name, A to Z',
} as const

export type CreatureSort = keyof typeof creatureSorts

export function isCreatureSort(value: unknown): value is CreatureSort {
  return typeof value === 'string' && Object.hasOwn(creatureSorts, value)
}
