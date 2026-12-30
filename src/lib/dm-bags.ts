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
  stepItem,
  takeOut,
  type InventoryEntry,
} from '../../convex/model'
import {
  bagDiff,
  isTakenBack,
  signedCount,
  stepsOf,
  stepTexts,
  whenText,
  type Bag,
  type BagWrite,
  type ItemFacts,
  type LogLine,
} from './bag-log'
import { isShip, type BagOwner } from './bag-owners'
import type { PlayCatalogue } from './play-pack'
import { addItem, COINS, moveItem, moveTargets, type Coin, type PlayState } from './player-sheet'
import { bagState, fieldsOf } from './player-sheet-store'

/**
 * The DM's bags page: every PC's bag and purse as columns to read and edit, each edit as a change
 * the store applies with one that undoes it, and the log as one row for each thing that changed.
 * The rules of a bag (containers, stacks, attunement) are the player sheet's own.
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

// --- A bag laid out -------------------------------------------------------------------------------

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
}

export type BoardGroup = {
  /** `on-you`, or the container's entry id. */
  id: string
  name: string
  /** The place a container sits in: `on-you`, or the entry id of the container around it. */
  parent?: string
  /** The container itself; the character has none, and a find that it doesn't match hides it. */
  container?: BoardRow
  rows: BoardRow[]
}

export type BoardColumn = {
  /** A ship's hold has no purse. */
  coins: { coin: Coin; amount: number }[]
  groups: BoardGroup[]
  /** Where an entry can go: the character and every container. */
  places: { id: string; name: string }[]
}

type BoardFilter = {
  /** Part of an item's name. */
  find?: string
}

type Listed = Pick<BagOwner, 'short' | 'ship'>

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
  filter: BoardFilter = {},
): BoardColumn {
  const { inventory } = bag
  const top = owner.ship ? 'Loose in the hold' : `On ${owner.short}`
  // A container has an id of its own, where a stack is named after its place: that tells them
  // apart for an item the list doesn't know.
  const isContainer = (entry: InventoryEntry) =>
    Boolean(facts(itemId(entry.item)).container) || entry.id !== stackId(entry.item, entry.in)
  // Two containers of one name in a bag go by a number each, in the order the bag holds them.
  const numbered = new Map<string, string>()
  const containers = inventory.filter(isContainer)
  for (const entry of containers) {
    const { name } = facts(itemId(entry.item))
    const same = containers.filter((other) => facts(itemId(other.item)).name === name)
    numbered.set(entry.id, same.length > 1 ? `${name} ${same.indexOf(entry) + 1}` : name)
  }
  const row = (entry: InventoryEntry): BoardRow => {
    const item = itemId(entry.item)
    const kind = facts(item)
    return {
      id: entry.id,
      item,
      name: numbered.get(entry.id) ?? kind.name,
      count: entry.count,
      attuned: entry.attuned,
      attunes: !owner.ship && (Boolean(kind.attunement) || entry.attuned),
      single: Boolean(kind.unique) || isContainer(entry),
      container: isContainer(entry),
      holds: contentsOf(inventory, entry.id).length,
    }
  }
  const shows = (candidate: BoardRow) => matches(candidate.name, filter.find)
  const byName = (left: BoardRow, right: BoardRow) => left.name.localeCompare(right.name)
  const nameOf = (id: string) => {
    const entry = inventory.find((candidate) => candidate.id === id)
    return entry ? (numbered.get(id) ?? facts(itemId(entry.item)).name) : top
  }

  const groups: BoardGroup[] = []
  const walk = (id: string, container?: InventoryEntry) => {
    const inside = inventory.filter((entry) => entry.in === id)
    groups.push({
      id,
      name: container ? nameOf(container.id) : top,
      ...(container ? { container: row(container), parent: container.in } : {}),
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

  const filtering = Boolean(filter.find?.trim())
  const kept = filtering
    ? groups
        .filter((group) => group.rows.length > 0 || (group.container && shows(group.container)))
        // A container that only holds a match is where the match is, not a match itself.
        .map(({ container, ...group }) => ({
          ...group,
          ...(container && shows(container) ? { container } : {}),
        }))
    : groups
  return {
    coins: (owner.ship ? [] : COINS).map((coin) => ({ coin, amount: bag.coins[coin] })),
    groups: kept,
    places: [
      { id: ON_YOU, name: top },
      ...inventory.filter(isContainer).map((entry) => ({ id: entry.id, name: nameOf(entry.id) })),
    ],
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

// --- The log, ready to show ---------------------------------------------------------------------

/** One thing a logged change did, in the DM's words, to take back on its own. */
export type ChangeRow = {
  /** The line's id and the step's key: names the row, also in a take-back. */
  id: string
  when: string
  /** Who made it: "Niek", "Niek took back", or "DM" and "Player" from before people had codes. */
  who: string
  byPlayer: boolean
  /** Whose bag: "Cassian", or "Swift to Auren" for a hand-over. */
  whose: string
  /** The bag to show it in. */
  owner: string
  /** The bags it touched, to show their faces: one, or giver then taker. */
  bags: readonly string[]
  /** The item's id, for its picture; a purse step has none. */
  item?: string
  /** "+10 Torch", "−3 Oil", "+500 gp", or "5 Rope" for a hand-over. */
  text: string
  tone: 'in' | 'out' | 'moved'
  /** The item's name, to find it in the bags; a purse step has none. */
  name?: string
  /** A later change took this step back. */
  takenBack: boolean
}

/** The rows of one logged change that are shown folded: many things at once. */
export type ChangeBulk = {
  id: string
  when: string
  who: string
  whose: string
  bags: readonly string[]
  /** A bag's very first entry in the log: what it held when recording began. */
  first: boolean
  rows: ChangeRow[]
}

export type ChangeList = {
  /** Newest first: a row on its own, or the rows of a bulk change folded together. */
  entries: ({ kind: 'row'; row: ChangeRow } | { kind: 'bulk'; bulk: ChangeBulk })[]
  /** How many rows there are for each bag, folded ones and taken-back ones left out. */
  counts: ReadonlyMap<string, number>
  /** The DM's own changes that were undone again, and their undoing, which are left out. */
  undone: number
}

/** A change of more things than this at once is folded into one entry. */
const BULK_FROM = 6

export const changeRowId = (line: Pick<LogLine, 'id' | 'step'>) => `${line.id}#${line.step ?? ''}`

/** The oldest line of each bag when it only brought things in: the bag as recording found it. */
function firstRecordings(lines: readonly LogLine[]): Set<string> {
  const oldest = new Map<string, LogLine>()
  for (const line of lines) {
    const so = oldest.get(line.owner)
    if (!so || line.at < so.at) oldest.set(line.owner, line)
  }
  return new Set(
    [...oldest.values()]
      .filter(
        (line) =>
          !line.to &&
          !line.undoes &&
          line.items.length > 1 &&
          line.items.every((step) => step.by > 0),
      )
      .map((line) => line.id),
  )
}

/**
 * The log for the Changes view: one row for each thing a change did. `shown` is what the filters
 * left of `lines`, the whole log. Without `everything` only what came from a player's sheet is
 * listed. A change of many things at once is folded, and a change of the DM's own that was undone
 * again is left out together with its undoing.
 */
export function changeList(
  lines: readonly LogLine[],
  shown: readonly LogLine[],
  names: Readonly<Record<string, string>>,
  facts: ItemFacts,
  everything: boolean,
): ChangeList {
  const name = (owner: string) => names[owner] ?? owner
  const firsts = firstRecordings(lines)
  const byEntry = new Map(
    lines.flatMap((line) =>
      // oxlint-disable-next-line no-underscore-dangle -- Convex names every document's id `_id`
      line.entries.map((entry) => [entry._id, line] as const),
    ),
  )
  const ownUndone = (line: LogLine) =>
    line.source === 'dm' &&
    (isTakenBack(line) || (line.undoes ? byEntry.get(line.undoes)?.source === 'dm' : false))
  const kept = shown.filter((line) => (everything ? !ownUndone(line) : line.source === 'player'))

  const counts = new Map<string, number>()
  const entries = kept.flatMap((line): ChangeList['entries'] => {
    const by = line.person ?? (line.source === 'dm' ? 'DM' : 'Player')
    const head = {
      when: whenText(line.at),
      who: line.undoes ? `${by} took back` : by,
      // A name that reads as words ("your holding area") starts the line with a capital.
      whose: (line.to
        ? `${name(line.owner)} to ${name(line.to)}`
        : line.other
          ? `${name(line.owner)}, with ${name(line.other)}`
          : name(line.owner)
      ).replace(/^./u, (first) => first.toUpperCase()),
      bags: line.to ? [line.owner, line.to] : [line.owner],
    }
    const rows = stepsOf(line).map((step): ChangeRow => {
      const [said] = stepTexts(step, facts)
      return {
        ...head,
        id: changeRowId(step),
        byPlayer: line.source === 'player',
        owner: line.owner,
        text: said?.text ?? '',
        tone: line.to ? 'moved' : (said?.by ?? 0) > 0 ? 'in' : 'out',
        ...(said?.item ? { item: said.item, name: facts(said.item).name } : {}),
        takenBack: line.taken.has(step.step ?? ''),
      }
    })
    const first = firsts.has(line.id)
    if (first || rows.length >= BULK_FROM)
      return [{ kind: 'bulk', bulk: { ...head, id: line.id, first, rows } }]
    const open = rows.filter((row) => !row.takenBack).length
    for (const owner of line.to ? [line.owner, line.to] : [line.owner])
      counts.set(owner, (counts.get(owner) ?? 0) + open)
    return rows.map((row) => ({ kind: 'row', row }))
  })
  return { entries, counts, undone: everything ? shown.length - kept.length : 0 }
}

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
  some?: number,
): Deed {
  const moving = holder.inventory.find((entry) => entry.id === id)
  // Part of a stack: the rest stays where it was, and so does the attunement.
  const part =
    moving && !kind.container && some !== undefined && some >= 1 && some < moving.count
      ? some
      : undefined
  if (moving && part !== undefined) {
    const there = stackId(moving.item, to.id)
    const joins = moving.in !== to.id && holder.inventory.some((entry) => entry.id === there)
    const inventory =
      moving.in === to.id
        ? holder.inventory
        : holder.inventory.map((entry) =>
            entry === moving
              ? { ...entry, count: entry.count - part }
              : entry.id === there
                ? { ...entry, count: entry.count + part }
                : entry,
          )
    return deed(
      [
        {
          holder,
          after: {
            coins: holder.coins,
            inventory:
              joins || moving.in === to.id
                ? inventory
                : [
                    { id: there, item: moving.item, in: to.id, count: part, attuned: false },
                    ...inventory,
                  ],
          },
        },
      ],
      `Moved ${part} of ${holder.short}’s ${kind.name} ${to.id === ON_YOU ? (isShip(holder.owner) ? 'out of its container' : 'onto them') : `into ${to.name}`}.`,
    )
  }
  const { state } = moveItem(stateOf(holder), id, to, kind.name, Boolean(kind.container))
  return deed(
    [{ holder, after: bagOf(state) }],
    `Moved ${holder.short}’s ${kind.name} ${to.id === ON_YOU ? (isShip(holder.owner) ? 'out of its container' : 'onto them') : `into ${to.name}`}.`,
  )
}

/**
 * The id an entry has once it is moved to `place`: a stack is named after where it is, a container
 * keeps its own id, also one that was stored under a stack's.
 */
export function idAfterMove(holder: Holder, id: string, place: string, container: boolean): string {
  const entry = holder.inventory.find((candidate) => candidate.id === id)
  return entry && !container && entry.id === stackId(entry.item, entry.in)
    ? stackId(entry.item, place)
    : id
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

/** Puts what was handed over into one of the taker's containers instead of on them. */
function packInto(inventory: InventoryEntry[], handed: InventoryEntry[], place: string) {
  const [given, ...inside] = handed
  if (!given) return inventory
  return inside.length || given.id !== stackId(given.item, given.in)
    ? [...inventory, { ...given, in: place }, ...inside]
    : stepItem(
        inventory,
        { id: stackId(given.item, place), item: given.item, in: place },
        given.count,
      )
}

/**
 * Hands some of an entry from one PC to another: a container goes whole, with what is in it. It
 * lands on the other character, or in the container of theirs that `into` names, and an attunement
 * to it ends.
 */
export function handItem(
  from: Holder,
  to: Holder,
  id: string,
  count: number,
  kind: ItemKind,
  into?: { id: string; name: string },
): Deed {
  const entry = from.inventory.find((candidate) => candidate.id === id)
  if (!entry) return { refused: 'That item is no longer in the bag.' }
  if (!Number.isInteger(count) || count < 1 || count > entry.count)
    return { refused: `${from.short} has ${entry.count} to hand over.` }
  if (kind.unique && to.inventory.some((held) => itemId(held.item) === itemId(entry.item)))
    return { refused: `${to.short} already has ${kind.name}, and there is only one.` }
  const carried = contentsOf(from.inventory, id).length
  try {
    const { rest, handed } = takeOut([...from.inventory], id, count)
    const packed = into && into.id !== ON_YOU ? into : undefined
    const inventory = packed
      ? packInto([...to.inventory], handed, packed.id)
      : handOver([...to.inventory], handed, Boolean(kind.unique))
    return deed(
      [
        { holder: from, after: { ...from, inventory: rest }, other: to.owner },
        { holder: to, after: { ...to, inventory }, other: from.owner },
      ],
      `Handed ${count > 1 ? `${count} ` : ''}${kind.name} from ${from.short} to ${to.short}${packed ? `, into ${packed.name}` : ''}${carried ? `, with the ${carried === 1 ? 'thing' : `${carried} things`} in it` : ''}.${entry.attuned ? ` ${from.short}’s attunement to it ended.` : ''}`,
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

/** A change that takes an item out of one place in a bag and puts it in another. */
const movesInBag = (change: BagWrite['change']) =>
  Boolean(change.items?.some((step) => step.by < 0) && change.items.some((step) => step.by > 0))

/**
 * Whether the store will take the writes with the bags as they are now: the refusal in the DM's
 * words, or nothing when they will land. The store hides its own reason outside development.
 * A move inside one bag is checked as a hand-over is: taking more than there is would otherwise
 * stop at nothing while the other half still adds the full count.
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
      if (write.other || movesInBag(write.change)) checkEnough(sheet, write.change)
      applyChange(sheet, write.change, 0)
    } catch (error) {
      return plainRefusal((error as Error).message)
    }
  }
  return undefined
}

/** Whether the writes, once the store takes them, leave `owner`'s bag without the entry `id`. */
export function goneAfter(
  writes: readonly BagWrite[],
  bags: readonly Holder[],
  owner: string,
  id: string,
): boolean {
  const bag = bags.find((candidate) => candidate.owner === owner)
  if (!bag) return true
  const sheet = { ...freshSheet(0), inventory: [...bag.inventory], coins: { ...bag.coins } }
  try {
    const after = writes
      .filter((write) => write.owner === owner)
      .reduce((current, write) => applyChange(current, write.change, 0), sheet)
    return !after.inventory.some((entry) => entry.id === id)
  } catch {
    // A change the store refuses changes nothing.
    return !bag.inventory.some((entry) => entry.id === id)
  }
}

/** A change the DM made on the bags page, as Undo keeps it between pages. */
export type DoneDeed = {
  writes: BagWrite[]
  said: string
  /** The log entries the store wrote for it, one for each write. */
  logged: (string | null)[]
  /** The entry's place in the URL before and after a move that renamed it. */
  pick?: { before: string; after: string }
}

/** Raised when the kept shape changes, so a list kept by an older page is dropped. */
const DEEDS_VERSION = 1

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null

const isDeed = (value: unknown): value is DoneDeed =>
  isRecord(value) &&
  typeof value.said === 'string' &&
  Array.isArray(value.logged) &&
  value.logged.every((id) => id === null || typeof id === 'string') &&
  Array.isArray(value.writes) &&
  value.writes.every(
    (write) =>
      isRecord(write) &&
      typeof write.owner === 'string' &&
      isRecord(write.change) &&
      isRecord(write.undo),
  ) &&
  (value.pick === undefined ||
    (isRecord(value.pick) &&
      typeof value.pick.before === 'string' &&
      typeof value.pick.after === 'string'))

/** The kept list as text. Only the last few stay: a long evening need not all be undoable. */
export const deedsText = (deeds: readonly DoneDeed[]) =>
  JSON.stringify({ version: DEEDS_VERSION, deeds: deeds.slice(-30) })

/** Reads a kept list back; anything that is not one, or is of another version, gives none. */
export function deedsFrom(text: string | null): DoneDeed[] {
  try {
    const kept: unknown = JSON.parse(text ?? 'null')
    if (!isRecord(kept) || kept.version !== DEEDS_VERSION || !Array.isArray(kept.deeds)) return []
    return kept.deeds.every(isDeed) ? kept.deeds : []
  } catch {
    return []
  }
}

/** A new container's id, as the player sheet names them. */
export const newContainerId = () =>
  `c-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`
