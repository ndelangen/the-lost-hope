import type { CampaignItemCategory, Item } from '#/definitions/item'
import type { Equipment, MagicItem } from '#/definitions/library'

import { contentToText } from './campaign'
import { damageLabel } from './stat-block'

/**
 * The item list of the player sheet: a bag only holds things the campaign already
 * knows, each by its ref. Campaign items come first, then the library's equipment and magic items.
 */

export type CatalogueType = 'campaign' | 'gear' | 'magic'

export const CATALOGUE_TYPE_LABELS: Record<CatalogueType, string> = {
  campaign: 'Campaign',
  gear: 'Gear',
  magic: 'Magic',
}

export type CatalogueEntry = {
  /**
   * `item:<key>` (a campaign item), `equipment:<key>` or `magicItem:<key>`: the kind and key of
   * the ref the live store keeps in a bag entry.
   */
  id: string
  name: string
  type: CatalogueType
  /** It only works for someone attuned to it. */
  attunement: boolean
  /**
   * One of a kind: a campaign item that isn't a stack. A sheet holds one at most, in one
   * container, and shows no count for it.
   */
  unique?: true
  /** It holds other items: a Backpack, a Bag of Holding. Each one is its own container. */
  container?: true
  /** What it is, in a sentence or two. May be empty. */
  about: string
  /** Something you use up in a fight, such as a potion: what it is for, and the dice it heals. */
  use?: { heals?: string }
}

const DICE = String.raw`\d+d\d+(?:\s*\+\s*\d+)?`

/**
 * The dice a healing potion gives back, read from its text: the amount it names, or its own row
 * of the Potions of Healing table ("Greater healing · Uncommon · 4d4 + 4").
 */
export function healingDice(name: string, text: string): string | undefined {
  if (!/regain/i.test(text) || !/hit points?/i.test(text)) return undefined
  const kind = name.replace(/^potions? of /i, '').trim()
  const row = new RegExp(String.raw`(?:^|\s)${kind} · [^·]*· (${DICE})`, 'i').exec(text)
  const dice =
    row?.[1] ?? new RegExp(String.raw`regains? (${DICE}) hit points?`, 'i').exec(text)?.[1]
  return dice?.replace(/\s+/g, '')
}

/** A catalogue entry with its category, which only the DM's bags page files items by. */
export type CategorisedEntry = CatalogueEntry & {
  /** What kind of thing it is: its own category, or its library entry's. */
  category: CampaignItemCategory
}

const firstParagraph = (content: unknown) =>
  Array.isArray(content) && content.length > 0 ? contentToText(content[0]) : ''

/** A line of facts a book prints above an item's description: "Weight · 3 lb". */
const FACT_LINE = /^[^.]{1,60}·[^.]{1,40}$/

/** The item's first paragraph that says what it is or does, past any line of facts. */
const firstDescription = (content: readonly unknown[]) =>
  content.map(contentToText).find((paragraph) => paragraph && !FACT_LINE.test(paragraph)) ?? ''

function equipmentAbout(item: Equipment) {
  const weapon = item.weapon
  const stats = weapon
    ? [
        `${weapon.damage.dice} ${damageLabel(weapon.damage.type)}`,
        weapon.versatile ? `two-handed ${weapon.versatile}` : '',
        weapon.range ? `range ${weapon.range.join('/')} ft.` : '',
      ]
    : item.armor
      ? [item.armor.kind === 'shield' ? `+${item.armor.ac} AC` : `AC ${item.armor.ac}`]
      : []
  return [item.detail ?? item.category, ...stats, firstParagraph(item.text)]
    .filter(Boolean)
    .join(' · ')
}

function magicUse(item: MagicItem): CatalogueEntry['use'] {
  if (item.category !== 'Potion') return undefined
  const heals = healingDice(item.name, item.text.map(contentToText).join(' '))
  return heals ? { heals } : {}
}

function magicAbout(item: MagicItem) {
  const heals = magicUse(item)?.heals
  // The healing potions share a table: name this one's own dice instead of pointing at it.
  const text = firstDescription(item.text)
  const says =
    heals && /as shown in/i.test(text)
      ? `You regain ${heals.replace('+', ' + ')} hit points when you drink it.`
      : text
  return [`${item.category}, ${item.rarity}`, says].filter(Boolean).join(' · ')
}

const byName = (left: CatalogueEntry, right: CatalogueEntry) => left.name.localeCompare(right.name)

/**
 * Every item a bag can hold. A campaign item that is one of a library entry takes that entry's
 * rules; one that only says in its notes that it needs attunement is read from there.
 */
export function buildCatalogue(
  campaignItems: Readonly<
    Record<string, Pick<Item, 'name' | 'library' | 'notes' | 'category' | 'stack' | 'container'>>
  >,
  equipment: ReadonlyMap<string, Equipment>,
  magicItems: ReadonlyMap<string, MagicItem>,
): CategorisedEntry[] {
  const campaign = Object.entries(campaignItems).map(([key, item]): CategorisedEntry => {
    const magic = item.library?.ref === 'magicItem' ? magicItems.get(item.library.key) : undefined
    const gear = item.library?.ref === 'equipment' ? equipment.get(item.library.key) : undefined
    const notes = contentToText(item.notes ?? [])
    return {
      id: `item:${key}`,
      name: item.name,
      type: 'campaign',
      category: magic?.category ?? gear?.category ?? item.category ?? 'Other',
      attunement: Boolean(magic?.attunement) || /requires attunement/i.test(notes),
      ...(item.stack ? {} : { unique: true as const }),
      ...(item.container || magic?.container || gear?.container
        ? { container: true as const }
        : {}),
      about:
        firstParagraph(item.notes) ||
        (magic ? magicAbout(magic) : gear ? equipmentAbout(gear) : (item.category ?? '')),
      ...(magic && magicUse(magic) ? { use: magicUse(magic) } : {}),
    }
  })
  const gear = [...equipment].map(([key, item]): CategorisedEntry => ({
    id: `equipment:${key}`,
    name: item.name,
    type: 'gear',
    category: item.category,
    attunement: false,
    ...(item.container ? { container: true as const } : {}),
    about: equipmentAbout(item),
  }))
  const magic = [...magicItems].map(([key, item]): CategorisedEntry => ({
    id: `magicItem:${key}`,
    name: item.name,
    type: 'magic',
    category: item.category,
    attunement: Boolean(item.attunement),
    ...(item.container ? { container: true as const } : {}),
    about: magicAbout(item),
    ...(magicUse(item) ? { use: magicUse(item) } : {}),
  }))
  return [...campaign.toSorted(byName), ...gear.toSorted(byName), ...magic.toSorted(byName)]
}

/** How many items show before the player types, and at most while they search. */
const SUGGESTED = 6
const MATCHES = 12

const EMPTY_INDEX: ReadonlyMap<string, CatalogueEntry> = new Map()
const indexes = new WeakMap<readonly CatalogueEntry[], ReadonlyMap<string, CatalogueEntry>>()

/**
 * The catalogue by item id. A catalogue holds thousands of items and the sheet looks things up
 * on every change, so each list is indexed once and the index kept for as long as the list lives.
 */
export function catalogueById(
  catalogue: readonly CatalogueEntry[] | undefined,
): ReadonlyMap<string, CatalogueEntry> {
  if (!catalogue) return EMPTY_INDEX
  let index = indexes.get(catalogue)
  if (!index) {
    index = new Map(catalogue.map((entry) => [entry.id, entry]))
    indexes.set(catalogue, index)
  }
  return index
}

/**
 * Search the catalogue by name or type. Names that start with the words typed come first; with
 * nothing typed, the first few items show as a hint of what is there.
 */
export function searchCatalogue(catalogue: readonly CatalogueEntry[], query: string) {
  const needle = query.trim().toLowerCase()
  if (!needle) return catalogue.slice(0, SUGGESTED)
  const hits = catalogue.filter(
    (entry) =>
      entry.name.toLowerCase().includes(needle) ||
      CATALOGUE_TYPE_LABELS[entry.type].toLowerCase().includes(needle),
  )
  const starts = (entry: CatalogueEntry) => (entry.name.toLowerCase().startsWith(needle) ? 0 : 1)
  return hits.toSorted((left, right) => starts(left) - starts(right)).slice(0, MATCHES)
}
