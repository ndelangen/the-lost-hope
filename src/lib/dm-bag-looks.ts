import type { BoardColumn, BoardRow } from './dm-bags'

/**
 * How the DM's bags page shows items so they are told apart by looking: each item's picture or
 * icon and the kind it is filed under, and the bags laid out by owner or by item.
 */

/** The few kinds the bags page files every item under. */
export const BAG_KINDS = ['special', 'arms', 'tools', 'food'] as const
export type BagKind = (typeof BAG_KINDS)[number]

export const BAG_KIND_NAMES: Record<BagKind, string> = {
  special: 'Special items',
  arms: 'Weapons and armour',
  tools: 'Tools and gear',
  food: 'Food and drink',
}

/** What an item looks like on the page. */
export type ItemLook = {
  kind: BagKind
  /** Its artwork: a campaign item's own, or its library entry's. */
  picture?: string
  /** A campaign item's icon, for one without artwork. */
  icon?: string
}

/** What the looks are read from: the campaign's items and the library's item entries. */
export type LookSources = {
  /** Campaign items by key. */
  items: Readonly<
    Record<
      string,
      {
        avatar?: string
        icon?: string
        category?: string
        library?: { ref: string; key: string }
      }
    >
  >
  /** The library's item entries; empty until they have loaded. */
  library: readonly {
    group?: string
    art?: readonly { file: string }[]
    printings: readonly { typed?: unknown }[]
  }[]
}

/** The shops whose goods are arms, and those whose goods are eaten. */
const ARMS_SHOPS = new Set(['Blacksmith'])
const FOOD_SHOPS = new Set([
  'Bakery',
  'Butcher',
  'Confectioner',
  'Fishmonger',
  'Greengrocer',
  'Grocer',
  'Tavern',
])

/** A campaign item of one of these categories is ordinary stock, not a special item. */
const ORDINARY: Readonly<Record<string, BagKind>> = {
  Ammunition: 'arms',
  'Food and Drink': 'food',
  'Adventuring Gear': 'tools',
  'Mount or Vehicle': 'tools',
  'Tack and Harness': 'tools',
  Tool: 'tools',
}

const keyOf = (entry: unknown) =>
  typeof entry === 'object' && entry !== null && 'key' in entry ? String(entry.key) : undefined

const typedKey = (typed: unknown): string | undefined => {
  if (typeof typed !== 'object' || typed === null) return undefined
  if ('magicItem' in typed) return `magicItem:${keyOf(typed.magicItem)}`
  if ('equipment' in typed) return `equipment:${keyOf(typed.equipment)}`
  return undefined
}

/** Reads every item's look, by its id (`item:crown`, `equipment:rope`, `magicItem:wand`). */
export function itemLooks({ items, library }: LookSources): (id: string) => ItemLook {
  const entries = new Map<string, { group?: string; picture?: string }>()
  for (const record of library)
    for (const printing of record.printings) {
      const key = typedKey(printing.typed)
      if (key && !entries.has(key))
        entries.set(key, {
          ...(record.group ? { group: record.group } : {}),
          ...(record.art?.[0] ? { picture: record.art[0].file } : {}),
        })
    }
  const shopKind = (group: string | undefined): BagKind =>
    group && ARMS_SHOPS.has(group) ? 'arms' : group && FOOD_SHOPS.has(group) ? 'food' : 'tools'

  return (id) => {
    const [ref, key = ''] = id.split(':')
    if (ref === 'item') {
      const item = items[key]
      const entry = item?.library && entries.get(`${item.library.ref}:${item.library.key}`)
      const picture = item?.avatar ?? entry?.picture
      return {
        kind: (item?.category && ORDINARY[item.category]) || 'special',
        ...(picture ? { picture } : {}),
        ...(item?.icon ? { icon: item.icon } : {}),
      }
    }
    const entry = entries.get(id)
    return {
      kind: ref === 'magicItem' ? 'special' : shopKind(entry?.group),
      ...(entry?.picture ? { picture: entry.picture } : {}),
    }
  }
}

/** One entry of a bag as a tile: the row the board knows, where it is and how it looks. */
export type BagTile = BoardRow & {
  look: ItemLook
  /** The container it is in; nothing when it is loose. */
  inside?: string
}

/** A bag's entries as tiles under the kinds they are, kinds without entries left out. */
export function tilesByKind(
  column: Pick<BoardColumn, 'groups'>,
  looks: (id: string) => ItemLook,
): { kind: BagKind; tiles: BagTile[] }[] {
  const tiles = column.groups.flatMap((group) => {
    const inside = group.container ? { inside: group.name } : {}
    return [
      ...(group.container
        ? [
            {
              ...group.container,
              look: looks(group.container.item),
              ...(group.inside ? { inside: group.inside } : {}),
            },
          ]
        : []),
      ...group.rows.map((row) => ({ ...row, look: looks(row.item), ...inside })),
    ]
  })
  return BAG_KINDS.map((kind) => ({
    kind,
    tiles: tiles
      .filter((tile) => tile.look.kind === kind)
      .toSorted((left, right) => left.name.localeCompare(right.name)),
  })).filter((group) => group.tiles.length > 0)
}

/** One item across every bag: who has it and how many, with each holder's entries. */
export type ShelfItem = {
  item: string
  name: string
  look: ItemLook
  holders: { owner: string; count: number; tiles: BagTile[] }[]
}

/** Every bag's items by kind, each item once with who has it: "who has the rope?" by looking. */
export function shelves(
  columns: readonly Pick<BoardColumn, 'owner' | 'groups'>[],
  looks: (id: string) => ItemLook,
): { kind: BagKind; items: ShelfItem[] }[] {
  const found = new Map<string, ShelfItem>()
  for (const column of columns)
    for (const { tiles } of tilesByKind(column, looks))
      for (const tile of tiles) {
        const so = found.get(tile.item) ?? {
          item: tile.item,
          name: tile.name,
          look: tile.look,
          holders: [],
        }
        found.set(tile.item, so)
        const holder = so.holders.find((candidate) => candidate.owner === column.owner)
        if (holder) {
          holder.count += tile.count
          holder.tiles.push(tile)
        } else so.holders.push({ owner: column.owner, count: tile.count, tiles: [tile] })
      }
  return BAG_KINDS.map((kind) => ({
    kind,
    items: [...found.values()]
      .filter((item) => item.look.kind === kind)
      .toSorted((left, right) => left.name.localeCompare(right.name)),
  })).filter((shelf) => shelf.items.length > 0)
}
