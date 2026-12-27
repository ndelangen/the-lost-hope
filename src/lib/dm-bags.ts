import {
  applyChange,
  checkEnough,
  ATTUNEMENT_LIMIT,
  checkFields,
  freshSheet,
  handOver,
  itemId,
  ON_YOU,
  stackId,
  takeOut,
  type InventoryEntry,
} from '../../convex/model'
import {
  bagDiff,
  filterLines,
  signedCount,
  stepTexts,
  whenText,
  type Bag,
  type BagNet,
  type BagPeriod,
  type BagWrite,
  type ItemFacts,
  type LogLine,
  type Net,
} from './bag-log'
import { isShip, type BagOwner } from './bag-owners'
import type { PlayCatalogue } from './play-pack'
import { addItem, COINS, moveItem, moveTargets, type Coin, type PlayState } from './player-sheet'
import { bagState, fieldsOf } from './player-sheet-store'

/**
 * The DM's bag board: every PC's bag and purse as columns to read and edit, with what a period
 * changed marked on the items, and each edit as a change the store applies with one that undoes
 * it. The rules of a bag (containers, stacks, attunement) are the player sheet's own.
 */

// --- What the item list says --------------------------------------------------------------------

export type ItemKind = {
  name: string
  unique?: boolean
  container?: boolean
  /** It only works for someone attuned to it. */
  attunement?: boolean
}

/** Reads an item's name and kind from the campaign's item list; an unlisted one goes by its key. */
export function itemFactsOf(catalogue: PlayCatalogue | undefined): (id: string) => ItemKind {
  const listed = new Map((catalogue ?? []).map((entry) => [entry.id, entry]))
  return (id) => {
    const entry = listed.get(id)
    if (!entry) return { name: id.slice(id.indexOf(':') + 1).replaceAll('_', ' ') }
    return {
      name: entry.name,
      ...(entry.unique ? { unique: true } : {}),
      ...(entry.container ? { container: true } : {}),
      ...(entry.attunement ? { attunement: true } : {}),
    }
  }
}

// --- The board ----------------------------------------------------------------------------------

export type BoardRow = {
  /** The inventory entry's id. */
  id: string
  /** The item's id, `equipment:rope`. */
  item: string
  name: string
  count: number
  attuned: boolean
  /** Attunement means something for this item, or it is attuned anyway. */
  attunes: boolean
  /** One of a kind or a container: there is one, and no count to change. */
  single: boolean
  container: boolean
  /** How many entries a container holds, however deep. */
  holds: number
  /** What the period did to this item in the whole bag. */
  mark?: Net
}

export type BoardGroup = {
  /** `on-you`, or the container's entry id. */
  id: string
  name: string
  /** The container this one is in, when it is not on the character. */
  inside?: string
  /** The container itself; the character has none. */
  container?: BoardRow
  rows: BoardRow[]
}

export type BoardColumn = {
  owner: string
  name: string
  /** What the board calls them in a sentence: "Cassian", "Little Purple". */
  short: string
  /** A ship's hold: no purse, and nobody to attune. */
  ship: boolean
  avatar?: string
  coins: { coin: Coin; amount: number; mark?: Net }[]
  groups: BoardGroup[]
  /** Items the period changed that are no longer in the bag. */
  gone: { item: string; name: string; mark: Net }[]
  /** Where an entry can go: the character and every container. */
  places: { id: string; name: string }[]
  /** How many log entries touched the bag in the period, and how many came from the player's sheet. */
  changes: number
  byPlayer: number
  /** Rows on show, with the filters on. */
  shown: number
  attunedCount: number
}

export type BoardFilter = {
  /** Part of an item's name. */
  find?: string
  /** Only what the period changed. */
  changedOnly?: boolean
}

type Listed = Pick<BagOwner, 'key' | 'name' | 'short' | 'avatar' | 'ship'>

const netOf = ({ net, changes, byPlayer }: Net): Net => ({ net, changes, byPlayer })

const matches = (name: string, find: string | undefined) =>
  !find?.trim() || name.toLowerCase().includes(find.trim().toLowerCase())

function contentsOf(inventory: readonly InventoryEntry[], id: string): InventoryEntry[] {
  const found = inventory.filter((entry) => entry.in === id)
  for (let at = 0; at < found.length; at++)
    found.push(...inventory.filter((entry) => entry.in === found[at]!.id))
  return found
}

/** One bag as a column: what is loose first, then each container with what is in it. */
export function boardColumn(
  owner: Listed,
  bag: Bag,
  facts: (id: string) => ItemKind,
  net: BagNet | undefined,
  filter: BoardFilter = {},
): BoardColumn {
  const { inventory } = bag
  const top = owner.ship ? 'Loose in the hold' : `On ${owner.short}`
  // A container has an id of its own, where a stack is named after its place: that tells them
  // apart for an item the list doesn't know.
  const isContainer = (entry: InventoryEntry) =>
    Boolean(facts(itemId(entry.item)).container) || entry.id !== stackId(entry.item, entry.in)
  const row = (entry: InventoryEntry): BoardRow => {
    const item = itemId(entry.item)
    const kind = facts(item)
    const mark = net?.items.get(item)
    return {
      id: entry.id,
      item,
      name: kind.name,
      count: entry.count,
      attuned: entry.attuned,
      attunes: !owner.ship && (Boolean(kind.attunement) || entry.attuned),
      single: Boolean(kind.unique) || isContainer(entry),
      container: isContainer(entry),
      holds: contentsOf(inventory, entry.id).length,
      ...(mark ? { mark: netOf(mark) } : {}),
    }
  }
  const shows = (candidate: BoardRow) =>
    matches(candidate.name, filter.find) && (!filter.changedOnly || Boolean(candidate.mark))
  const byName = (left: BoardRow, right: BoardRow) => left.name.localeCompare(right.name)
  const nameOf = (id: string) => {
    const entry = inventory.find((candidate) => candidate.id === id)
    return entry ? facts(itemId(entry.item)).name : top
  }

  const groups: BoardGroup[] = []
  const walk = (id: string, container?: InventoryEntry) => {
    const inside = inventory.filter((entry) => entry.in === id)
    groups.push({
      id,
      name: container ? facts(itemId(container.item)).name : top,
      ...(container && container.in !== ON_YOU ? { inside: nameOf(container.in) } : {}),
      ...(container ? { container: row(container) } : {}),
      rows: inside
        .filter((entry) => !isContainer(entry))
        .map(row)
        .filter(shows)
        .toSorted(byName),
    })
    for (const entry of inside
      .filter(isContainer)
      .toSorted((left, right) => nameOf(left.id).localeCompare(nameOf(right.id))))
      walk(entry.id, entry)
  }
  walk(ON_YOU)

  const filtering = Boolean(filter.find?.trim()) || Boolean(filter.changedOnly)
  const kept = filtering
    ? groups.filter((group) => group.rows.length > 0 || (group.container && shows(group.container)))
    : groups
  const held = new Set(inventory.map((entry) => itemId(entry.item)))
  return {
    owner: owner.key,
    name: owner.name,
    short: owner.short,
    ship: Boolean(owner.ship),
    ...(owner.avatar ? { avatar: owner.avatar } : {}),
    coins: (owner.ship ? [] : COINS).map((coin) => ({
      coin,
      amount: bag.coins[coin],
      ...(net?.coins[coin] ? { mark: net.coins[coin] } : {}),
    })),
    groups: kept,
    gone: [...(net?.items ?? [])]
      .filter(([id]) => !held.has(id))
      .map(([id, mark]) => ({
        item: id,
        name: facts(id).name,
        mark: netOf(mark),
      }))
      .filter((entry) => matches(entry.name, filter.find))
      .toSorted((left, right) => left.name.localeCompare(right.name)),
    places: [
      { id: ON_YOU, name: top },
      ...inventory.filter(isContainer).map((entry) => ({ id: entry.id, name: nameOf(entry.id) })),
    ],
    changes: net?.changes ?? 0,
    byPlayer: net?.byPlayer ?? 0,
    shown: kept.reduce(
      (sum, group) => sum + group.rows.length + (group.container && shows(group.container) ? 1 : 0),
      0,
    ),
    attunedCount: inventory.filter((entry) => entry.attuned).length,
  }
}

/** Where a row can move: every place but where it is, itself and what is inside it. */
export function placesFor(bag: Bag, column: Pick<BoardColumn, 'places'>, id: string) {
  const allowed = new Set(
    moveTargets(
      stateOf(bag),
      id,
      column.places.map((place) => place.id).filter((place) => place !== ON_YOU),
    ),
  )
  return column.places.filter((place) => allowed.has(place.id))
}

/** "+2", "−3", or "in and out" for something that came and went: what a mark says. */
export const markText = (mark: Net) => (mark.net === 0 ? 'in and out' : signedCount(mark.net))

/** Who holds an item whose name has `find` in it, for "who has the rope?": each PC with how many. */
export function holdersOf(columns: readonly BoardColumn[], find: string) {
  return columns.flatMap((column) => {
    const rows = column.groups
      .flatMap((group) => [...group.rows, ...(group.container ? [group.container] : [])])
      .filter((row) => matches(row.name, find))
    const count = rows.reduce((sum, row) => sum + row.count, 0)
    return count ? [{ owner: column.owner, name: column.short, count }] : []
  })
}

// --- The log, ready to show ---------------------------------------------------------------------

export type AuditRow = {
  id: string
  when: string
  /** Who made it: "DM", "Player", "DM took back". */
  who: string
  /** Whose bag: "Cassian", or "Swift to Auren" for a hand-over. */
  whose: string
  /** The PC whose bag to show on the board. */
  owner: string
  steps: { text: string; tone: 'in' | 'out' | 'moved'; item?: string; name?: string }[]
  /** A later change took this one back. */
  takenBack: boolean
}

/** A log line in the DM's words. `names` has what each bag's owner is called. */
export function auditRow(
  line: LogLine,
  names: Readonly<Record<string, string>>,
  facts: ItemFacts,
): AuditRow {
  const name = (owner: string) => names[owner] ?? owner
  const by = line.source === 'dm' ? 'DM' : 'Player'
  return {
    id: line.id,
    when: whenText(line.at),
    who: line.undoes ? `${by} took back` : by,
    whose: line.to
      ? `${name(line.owner)} to ${name(line.to)}`
      : line.other
        ? `${name(line.owner)}, with ${name(line.other)}`
        : name(line.owner),
    owner: line.owner,
    steps: stepTexts(line, facts).map((step) => ({
      text: step.text,
      tone: line.to ? 'moved' : step.by > 0 ? 'in' : 'out',
      ...(step.item ? { item: step.item, name: facts(step.item).name } : {}),
    })),
    takenBack: line.takenBack,
  }
}

/** The lines behind one item's mark on the board: what the period did to it in one PC's bag. */
export const linesOfItem = (
  lines: readonly LogLine[],
  period: BagPeriod,
  owner: string,
  item: string,
) => filterLines(lines, { period, owner, item })

/** The lines behind a purse's marks: what the period did to one PC's coins. */
export const linesOfPurse = (lines: readonly LogLine[], period: BagPeriod, owner: string) =>
  filterLines(lines, { period, owner, coins: true })

// --- What the DM does ---------------------------------------------------------------------------

/** What a press worked out: the writes and what to say, or why it can't be done. */
export type Deed = { writes: BagWrite[]; said: string } | { refused: string }

export type Holder = Bag & { owner: string; short: string }

const stateOf = (bag: Bag): PlayState => bagState(bag.inventory, bag.coins)

const bagOf = (state: PlayState): Bag => {
  const { inventory, coins } = fieldsOf(state)
  return { inventory, coins }
}

/** What the store says when it refuses, in the DM's words. */
export function plainRefusal(message: string): string {
  if (/can be attuned/.test(message))
    return `Only ${ATTUNEMENT_LIMIT} items can be attuned at once. End one first.`
  if (/already have/.test(message)) return 'They already have that item, and there is only one.'
  if (/inside itself/.test(message)) return 'A container can’t go inside itself.'
  if (/which the sheet doesn't have/.test(message)) return 'That container is no longer in the bag.'
  if (/does not hold/.test(message)) return 'That item is no longer in the bag.'
  const give = /Can't give (\d+) of (\d+)/.exec(message)
  if (give) return `There are only ${give[2]} to move.`
  if (/Not enough/.test(message)) return 'They no longer have that many coins.'
  return 'The store refused that change. Nothing was changed.'
}

/** The writes that turn bags into what they should be, checked the way the store checks them. */
function deed(
  turns: readonly { holder: Holder; after: Bag; other?: string }[],
  said: string,
): Deed {
  const writes: BagWrite[] = []
  for (const { holder, after, other } of turns) {
    try {
      checkFields({ inventory: [...after.inventory], coins: { ...after.coins } })
    } catch (error) {
      return { refused: plainRefusal((error as Error).message) }
    }
    const change = bagDiff(holder, after)
    const undo = bagDiff(after, holder)
    if (change && undo)
      writes.push({ owner: holder.owner, change, undo, ...(other ? { other } : {}) })
  }
  return writes.length ? { writes, said } : { refused: 'That changes nothing.' }
}

/** One of an item from the campaign's list, on the character or in one of their containers. */
export function addToBag(
  holder: Holder,
  item: string,
  kind: ItemKind,
  into: string,
  newId: () => string,
): Deed {
  if (kind.unique && holder.inventory.some((entry) => itemId(entry.item) === item))
    return { refused: `${holder.short} already has ${kind.name}, and there is only one.` }
  const { state } = addItem(
    stateOf(holder),
    item,
    kind.name,
    { id: into, name: '' },
    { ...kind, newId: newId() },
    () => '',
  )
  return deed([{ holder, after: bagOf(state) }], `Added ${kind.name} to ${holder.short}.`)
}

/** Sets how many of an entry there are; 0 takes it out of the bag. */
export function setCount(holder: Holder, id: string, count: number, kind: ItemKind): Deed {
  const entry = holder.inventory.find((candidate) => candidate.id === id)
  if (!entry) return { refused: 'That item is no longer in the bag.' }
  if (!Number.isInteger(count) || count < 0) return { refused: 'Type a whole number, 0 or more.' }
  if (count === 0) return removeFromBag(holder, id, kind, 'keep')
  if (count > 1 && (kind.unique || kind.container))
    return {
      refused: kind.unique
        ? `There is only one ${kind.name}.`
        : `Each ${kind.name} is its own container. Add another one instead.`,
    }
  const inventory = holder.inventory.map((held) => (held.id === id ? { ...held, count } : held))
  return deed(
    [{ holder, after: { ...holder, inventory } }],
    `${holder.short} now has ${count} ${kind.name}.`,
  )
}

/**
 * Takes an entry out of the bag. What a container holds goes with it, or stays on the character:
 * `contents` says which, and it is kept unless the DM chose to remove it.
 */
export function removeFromBag(
  holder: Holder,
  id: string,
  kind: ItemKind,
  contents: 'remove' | 'keep',
): Deed {
  const inside = holder.inventory.filter((entry) => entry.in === id)
  const all = contentsOf(holder.inventory, id)
  if (contents === 'remove' || inside.length === 0) {
    const going = new Set([id, ...all.map((entry) => entry.id)])
    const inventory = holder.inventory.filter((entry) => !going.has(entry.id))
    return deed(
      [{ holder, after: { ...holder, inventory } }],
      all.length
        ? `Removed ${kind.name} from ${holder.short}, with the ${all.length} ${all.length === 1 ? 'thing' : 'things'} in it.`
        : `Removed ${kind.name} from ${holder.short}.`,
    )
  }
  let state = stateOf(holder)
  for (const entry of inside) {
    // A stack is named after its place; a container has an id of its own and keeps it.
    const isContainer = entry.id !== stackId(entry.item, entry.in)
    state = moveItem(state, entry.id, { id: ON_YOU, name: '' }, '', isContainer).state
  }
  const kept = bagOf(state)
  return deed(
    [{ holder, after: { ...kept, inventory: kept.inventory.filter((entry) => entry.id !== id) } }],
    `Removed ${kind.name} from ${holder.short}. What was in it stays on ${holder.short}.`,
  )
}

/**
 * Sets a purse from what the DM typed: `120` is the new amount, `+50` and `-20` add and take away.
 */
export function changeCoins(holder: Holder, coin: Coin, typed: string): Deed {
  const text = typed.replaceAll(/[\s,.]/g, '').replace('−', '-')
  if (!/^[+-]?\d+$/.test(text))
    return { refused: 'Type a whole number to set the amount, or +50 or -20 to add or take away.' }
  const relative = text.startsWith('+') || text.startsWith('-')
  const amount = relative ? holder.coins[coin] + Number(text) : Number(text)
  if (amount < 0)
    return {
      refused: `${holder.short} has only ${holder.coins[coin].toLocaleString('en')} ${coin}.`,
    }
  return deed(
    [{ holder, after: { ...holder, coins: { ...holder.coins, [coin]: amount } } }],
    `${holder.short} now has ${amount.toLocaleString('en')} ${coin} (${signedCount(amount - holder.coins[coin])}).`,
  )
}

/** Moves an entry onto the character or into one of their containers, with what is inside it. */
export function moveInBag(
  holder: Holder,
  id: string,
  to: { id: string; name: string },
  kind: ItemKind,
): Deed {
  const { state } = moveItem(stateOf(holder), id, to, kind.name, Boolean(kind.container))
  return deed(
    [{ holder, after: bagOf(state) }],
    `Moved ${holder.short}’s ${kind.name} ${to.id === ON_YOU ? (isShip(holder.owner) ? 'out of its container' : 'onto them') : `into ${to.name}`}.`,
  )
}

/** Attunes a PC to an item they hold, or ends it. */
export function attuneInBag(holder: Holder, id: string, attuned: boolean, kind: ItemKind): Deed {
  if (attuned && holder.inventory.filter((entry) => entry.attuned).length >= ATTUNEMENT_LIMIT)
    return {
      refused: `${holder.short} is attuned to ${ATTUNEMENT_LIMIT} items already. End one first.`,
    }
  const inventory = holder.inventory.map((entry) =>
    entry.id === id ? { ...entry, attuned } : entry,
  )
  return deed(
    [{ holder, after: { ...holder, inventory } }],
    attuned
      ? `${holder.short} is attuned to ${kind.name}.`
      : `Ended ${holder.short}’s attunement to ${kind.name}.`,
  )
}

/**
 * Hands some of an entry from one PC to another: a container goes whole, with what is in it. It
 * lands on the other character, and an attunement to it ends.
 */
export function handItem(
  from: Holder,
  to: Holder,
  id: string,
  count: number,
  kind: ItemKind,
): Deed {
  const entry = from.inventory.find((candidate) => candidate.id === id)
  if (!entry) return { refused: 'That item is no longer in the bag.' }
  if (!Number.isInteger(count) || count < 1 || count > entry.count)
    return { refused: `${from.short} has ${entry.count} to hand over.` }
  if (kind.unique && to.inventory.some((held) => itemId(held.item) === itemId(entry.item)))
    return { refused: `${to.short} already has ${kind.name}, and there is only one.` }
  try {
    const { rest, handed } = takeOut([...from.inventory], id, count)
    const inventory = handOver([...to.inventory], handed, Boolean(kind.unique))
    return deed(
      [
        { holder: from, after: { ...from, inventory: rest }, other: to.owner },
        { holder: to, after: { ...to, inventory }, other: from.owner },
      ],
      `Handed ${count > 1 ? `${count} ` : ''}${kind.name} from ${from.short} to ${to.short}.${entry.attuned ? ` ${from.short}’s attunement to it ended.` : ''}`,
    )
  } catch (error) {
    return { refused: plainRefusal((error as Error).message) }
  }
}

/** Hands coins of one kind from one PC to another; never more than they have. */
export function handCoins(from: Holder, to: Holder, coin: Coin, typed: string): Deed {
  const amount = Number(typed.replaceAll(/[\s,.]/g, ''))
  if (!Number.isInteger(amount) || amount < 1)
    return { refused: 'Type how many coins to hand over.' }
  if (amount > from.coins[coin])
    return { refused: `${from.short} has only ${from.coins[coin].toLocaleString('en')} ${coin}.` }
  const purse = (holder: Holder, by: number) => ({
    ...holder,
    coins: { ...holder.coins, [coin]: holder.coins[coin] + by },
  })
  return deed(
    [
      { holder: from, after: purse(from, -amount), other: to.owner },
      { holder: to, after: purse(to, amount), other: from.owner },
    ],
    `Handed ${amount.toLocaleString('en')} ${coin} from ${from.short} to ${to.short}.`,
  )
}

/**
 * The writes that undo a deed's writes. `logged` holds the log entry each write made, in order, so
 * the log shows the undo as taking that entry back.
 */
export const undoOf = (
  writes: readonly BagWrite[],
  logged: readonly (string | null)[] = [],
): BagWrite[] =>
  writes.map(({ change, undo, undoes: _undoes, ...write }, index) => ({
    ...write,
    change: undo,
    undo: change,
    ...(logged[index] ? { undoes: logged[index] } : {}),
  }))

/**
 * Whether the store will take the writes with the bags as they are now: the refusal in the DM's
 * words, or nothing when they will land. The store hides its own reason outside development.
 */
export function refusalOf(
  writes: readonly BagWrite[],
  bags: readonly Holder[],
): string | undefined {
  for (const write of writes) {
    const bag = bags.find((candidate) => candidate.owner === write.owner)
    if (!bag) return 'That character has no sheet yet.'
    const sheet = {
      ...freshSheet(0),
      inventory: [...bag.inventory],
      coins: { ...bag.coins },
    }
    try {
      if (write.other) checkEnough(sheet, write.change)
      applyChange(sheet, write.change, 0)
    } catch (error) {
      return plainRefusal((error as Error).message)
    }
  }
  return undefined
}

/** A new container's id, as the player sheet names them. */
export const newContainerId = () =>
  `c-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`
