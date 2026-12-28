import type { CampaignItemCategory } from '#/definitions/item'

import { DM_HOLDING, type BagOwner } from './bag-owners'
import { boardColumn, type BoardColumn, type BoardRow, type Holder, type ItemKind } from './dm-bags'
import { ON_YOU, type Coin } from './player-sheet'
import type { CatalogueEntry } from './player-sheet-catalogue'

/**
 * How the DM's bags page shows items so they are told apart by looking: each item's picture or
 * icon and the kind it is filed under, and a bag as its owner's face, purse and tiles under those
 * kinds.
 */

/** The few kinds the bags page files every item under, in the order it shows them. */
export const BAG_KINDS = ['special', 'arms', 'ammunition', 'tools', 'gear', 'food'] as const
export type BagKind = (typeof BAG_KINDS)[number]

export const BAG_KIND_NAMES: Record<BagKind, string> = {
  special: 'Special items',
  arms: 'Weapons and armour',
  ammunition: 'Ammunition',
  tools: 'Tools',
  gear: 'Gear',
  food: 'Food and drink',
}

/** Where ordinary stock of each category is filed. */
const KIND_OF_CATEGORY = {
  'Adventuring Gear': 'gear',
  Ammunition: 'ammunition',
  Armor: 'arms',
  'Food and Drink': 'food',
  'Mount or Vehicle': 'gear',
  Other: 'gear',
  Poison: 'gear',
  Shield: 'arms',
  'Tack and Harness': 'gear',
  Tool: 'tools',
  'Trade Good': 'gear',
  Weapon: 'arms',
  // Only magic items have these.
  Potion: 'special',
  Ring: 'special',
  Rod: 'special',
  Scroll: 'special',
  Staff: 'special',
  Wand: 'special',
  'Wondrous Item': 'special',
} as const satisfies Record<CampaignItemCategory, BagKind>

/** The few items the page files apart from their category: the data calls these gear. */
const KIND_OF_ITEM: Readonly<Record<string, BagKind>> = {
  'equipment:rations': 'food',
  'equipment:keg_of_ale': 'food',
}

/** What the item list says of an item that decides its kind. */
type Listed = Pick<CatalogueEntry, 'id' | 'type' | 'unique'>

/**
 * The kind an item is filed under: a magic item and a one-of-a-kind campaign item are special;
 * ordinary stock goes by its category. An item the list doesn't know is gear.
 */
export function bagKind(
  entry: Listed | undefined,
  category: CampaignItemCategory | undefined,
): BagKind {
  if (!entry) return 'gear'
  if (entry.type === 'magic' || (entry.type === 'campaign' && entry.unique)) return 'special'
  return KIND_OF_ITEM[entry.id] ?? (category ? KIND_OF_CATEGORY[category] : 'gear')
}

/** A picture's resized copies: the shared start of their addresses, and the widths there are. */
export type ItemArt = { base: string; widths: readonly number[] }

/** A drawn stand-in that says more than the item's kind does. */
export type StandIn = 'flask' | 'spear'

/** The stand-in an unpainted item gets by its name, where its kind's icon would say too little. */
export const standInOf = (name: string): StandIn | undefined =>
  /potion|flask|vial/i.test(name) ? 'flask' : /javelin|spear/i.test(name) ? 'spear' : undefined

/** What an item looks like on the page. */
export type ItemLook = {
  kind: BagKind
  /** Its artwork: a campaign item's own, or its library entry's. */
  picture?: ItemArt
  /** A campaign item's icon, for one without artwork. */
  icon?: string
  standIn?: StandIn
}

/**
 * What the DM's bags page needs of every item beyond the players' list, as one file of the play
 * pack: its category, its picture's resized copies, and what the books say it costs and weighs.
 */
export type CatalogueLooks = {
  /** The lists of widths pictures were resized to; a picture names one by its place here. */
  widths: readonly (readonly number[])[]
  items: Readonly<
    Record<
      string,
      {
        category: CampaignItemCategory
        picture?: readonly [base: string, widths: number]
        icon?: string
        price?: string
        /** Pounds. */
        weight?: number
      }
    >
  >
}

/** What the looks file is built from. */
export type LookSources = {
  /** Every item a bag can hold, with its category. */
  entries: readonly { id: string; category: CampaignItemCategory }[]
  /** Campaign items by key. */
  items: Readonly<
    Record<string, { avatar?: string; icon?: string; library?: { ref: string; key: string } }>
  >
  /** The library's item entries, for their pictures. */
  library: readonly {
    art?: readonly { file: string }[]
    printings: readonly { typed?: unknown }[]
  }[]
  /** What the books say a piece of equipment costs and weighs, by its id. */
  worth: ReadonlyMap<string, { price?: string; weight?: number }>
  /** A picture's resized copies, where it has any. */
  sized: (source: string) => ItemArt | undefined
}

const keyOf = (entry: unknown) =>
  typeof entry === 'object' && entry !== null && 'key' in entry ? String(entry.key) : undefined

const typedKey = (typed: unknown): string | undefined => {
  if (typeof typed !== 'object' || typed === null) return undefined
  if ('magicItem' in typed) return `magicItem:${keyOf(typed.magicItem)}`
  if ('equipment' in typed) return `equipment:${keyOf(typed.equipment)}`
  return undefined
}

/** A slot never draws a picture wider than this, so the file leaves the larger copies out. */
const WIDEST = 256

/**
 * Builds the looks file. A campaign item shows its own picture, or its library entry's; it costs
 * and weighs what that entry does.
 */
export function buildCatalogueLooks({
  entries,
  items,
  library,
  worth,
  sized,
}: LookSources): CatalogueLooks {
  const pictures = new Map<string, string>()
  for (const record of library)
    for (const printing of record.printings) {
      const key = typedKey(printing.typed)
      const picture = record.art?.[0]?.file
      if (key && picture && !pictures.has(key)) pictures.set(key, picture)
    }
  const widths: number[][] = []
  const listOf = (art: ItemArt) => {
    const list = art.widths.filter((width) => width <= WIDEST)
    const at = widths.findIndex((known) => known.join() === list.join())
    return at === -1 ? widths.push(list) - 1 : at
  }
  const looks = entries.map(({ id, category }) => {
    const [ref, key = ''] = id.split(':')
    const item = ref === 'item' ? items[key] : undefined
    const entry = item?.library ? `${item.library.ref}:${item.library.key}` : id
    const source = item?.avatar ?? pictures.get(entry)
    const art = source ? sized(source) : undefined
    return [
      id,
      {
        category,
        ...(art ? { picture: [art.base, listOf(art)] as const } : {}),
        ...(item?.icon ? { icon: item.icon } : {}),
        ...worth.get(entry),
      },
    ] as const
  })
  return { widths, items: Object.fromEntries(looks) }
}

/** Reads every item's look, by its id (`item:crown`, `equipment:rope`, `magicItem:wand`). */
export function itemLooks(
  catalogue: readonly (Listed & { name: string })[],
  looks: CatalogueLooks | undefined,
): (id: string) => ItemLook {
  const listed = new Map(catalogue.map((entry) => [entry.id, entry]))
  return (id) => {
    const entry = listed.get(id)
    const known = looks?.items[id]
    const widths = known?.picture && looks?.widths[known.picture[1]]
    const standIn = entry && standInOf(entry.name)
    return {
      kind: bagKind(entry, known?.category),
      ...(known?.picture && widths ? { picture: { base: known.picture[0], widths } } : {}),
      ...(known?.icon ? { icon: known.icon } : {}),
      ...(standIn ? { standIn } : {}),
    }
  }
}

/** One entry of a bag as a tile: the row the board knows, where it is and how it looks. */
export type BagTile = BoardRow & {
  look: ItemLook
  /** Where it sits: `on-you`, or the entry id of the container it is in. */
  place: string
  /** The name of the container it is in; nothing when it is loose. */
  inside?: string
}

/** Every entry of a bag as a tile, a container before what it holds. */
export function bagTiles(
  column: Pick<BoardColumn, 'groups'>,
  looks: (id: string) => ItemLook,
): BagTile[] {
  const names = new Map(column.groups.map((group) => [group.id, group.name]))
  const at = (place: string) => {
    const inside = place === ON_YOU ? undefined : names.get(place)
    return { place, ...(inside ? { inside } : {}) }
  }
  return column.groups.flatMap((group) => [
    ...(group.container
      ? [{ ...group.container, look: looks(group.container.item), ...at(group.parent ?? ON_YOU) }]
      : []),
    ...group.rows.map((row) => ({ ...row, look: looks(row.item), ...at(group.id) })),
  ])
}

const byKindThenName = (left: BagTile, right: BagTile) =>
  BAG_KINDS.indexOf(left.look.kind) - BAG_KINDS.indexOf(right.look.kind) ||
  left.name.localeCompare(right.name)

/** What sits directly in one place of a bag: the containers among it first, then by kind. */
export const tilesIn = (tiles: readonly BagTile[], place: string): BagTile[] => {
  const here = tiles.filter((tile) => tile.place === place).toSorted(byKindThenName)
  return [...here.filter((tile) => tile.container), ...here.filter((tile) => !tile.container)]
}

/** Tiles under the kinds they are, kinds without tiles left out. */
export function tilesByKind(tiles: readonly BagTile[]): { kind: BagKind; tiles: BagTile[] }[] {
  return BAG_KINDS.map((kind) => ({
    kind,
    tiles: tiles.filter((tile) => tile.look.kind === kind).toSorted(byKindThenName),
  })).filter((group) => group.tiles.length > 0)
}

/** Whose bag: a character, a ship or the DM's holding area, as the page shows them. */
export type BagFace = {
  owner: string
  name: string
  avatar?: string
  ship: boolean
  /** It is the DM's holding area, which has a hand for a face. */
  holding?: true
}

/** A container of a bag, as a place things are in. */
export type BagPlace = {
  /** The container's entry id. */
  id: string
  name: string
  /** Where the container itself sits: `on-you`, or another container's id. */
  parent: string
}

/**
 * One bag on the Now view: its face and purse, every entry as a tile that says where it sits, and
 * its containers. Under a find, only what matches and the containers a match is in.
 */
export type NowBag = BagFace & {
  /** A character without a sheet in the store: there is no bag to show or to give to. */
  missing: boolean
  coins: readonly { coin: Coin; amount: number }[]
  tiles: readonly BagTile[]
  places: readonly BagPlace[]
}

/** A bag as the Now view shows it, narrowed to a find; `held` is absent without a stored sheet. */
export function nowBag(
  owner: BagOwner,
  held: Holder | undefined,
  facts: (id: string) => ItemKind,
  looks: (id: string) => ItemLook,
  find?: string,
): NowBag {
  const face = {
    owner: owner.key,
    // A ship goes by its name; a character by the name a sentence uses.
    name: owner.ship ? owner.name : owner.short,
    ship: Boolean(owner.ship),
    ...(owner.avatar ? { avatar: owner.avatar } : {}),
    ...(owner.key === DM_HOLDING ? { holding: true as const } : {}),
  }
  if (!held) return { ...face, missing: true, coins: [], tiles: [], places: [] }
  const column = boardColumn(owner, held, facts, find ? { find } : {})
  return {
    ...face,
    missing: false,
    coins: column.coins,
    tiles: bagTiles(column, looks),
    places: column.groups
      .filter((group) => group.id !== ON_YOU)
      .map((group) => ({ id: group.id, name: group.name, parent: group.parent ?? ON_YOU })),
  }
}
