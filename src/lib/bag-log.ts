import {
  changeBetween,
  freshSheet,
  itemId,
  ON_YOU,
  stackId,
  stepItem,
  type BagLogEntry,
  type InventoryEntry,
  type ItemRef,
  type SheetChange,
} from '../../convex/model'
import { COINS, type Coin } from './player-sheet'

/**
 * The bag log as the DM reads it: the periods a campaign falls into (each session evening and the
 * time at home between them), what a period changed in each bag, the log as lines, and how to take
 * one line back. The store keeps only steps ("2 more rations"), never where in the bag they were.
 */

const AMSTERDAM = 'Europe/Amsterdam'
const DAY = 24 * 60 * 60 * 1000

/** The hour, the morning after, until which a session evening lasts. */
const EVENING_ENDS_AT = 6

/**
 * When the live store started logging bags. A period that starts before it has changes nobody
 * recorded. An older entry (test data) moves the start back: see `recordedSince`.
 */
export const BAG_LOG_STARTS = Date.UTC(2026, 11, 27, 5)

const clock = new Intl.DateTimeFormat('en-GB', {
  timeZone: AMSTERDAM,
  hourCycle: 'h23',
  year: 'numeric',
  month: 'numeric',
  day: 'numeric',
  hour: 'numeric',
  minute: 'numeric',
})

/** The moment Amsterdam's clocks show `hour` on a day; the day is read from the date in UTC. */
export function amsterdamTime(day: Date, hour: number): number {
  const guess = Date.UTC(day.getUTCFullYear(), day.getUTCMonth(), day.getUTCDate(), hour)
  const shown = Object.fromEntries(
    clock.formatToParts(new Date(guess)).map((part) => [part.type, Number(part.value)]),
  )
  const there = Date.UTC(shown.year!, shown.month! - 1, shown.day!, shown.hour!, shown.minute!)
  return guess - (there - guess)
}

const dayAndTime = new Intl.DateTimeFormat('en-GB', {
  timeZone: AMSTERDAM,
  hourCycle: 'h23',
  weekday: 'short',
  day: 'numeric',
  month: 'short',
  hour: '2-digit',
  minute: '2-digit',
})
const dayOnly = new Intl.DateTimeFormat('en-GB', {
  timeZone: AMSTERDAM,
  day: 'numeric',
  month: 'short',
})

/** "Fri 25 Dec, 23:20", on Amsterdam's clock. */
export const whenText = (at: number) => dayAndTime.format(new Date(at))
/** "25 Dec", on Amsterdam's clock. */
export const dayText = (at: number) => dayOnly.format(new Date(at))

// --- Periods ------------------------------------------------------------------------------------

export type BagPeriod = {
  /** Names the period in the URL: `s16` session 16's evening, `h16` the time at home after it. */
  key: string
  kind: 'session' | 'home' | 'all'
  label: string
  /** From this moment on. */
  start: number
  /** Up to this moment; a period still running has none. */
  end?: number
}

export const ALL_RECORDED: BagPeriod = {
  key: 'all',
  kind: 'all',
  label: 'Everything recorded',
  start: 0,
}

/**
 * The periods up to now, newest first, then everything recorded. A session is its date in
 * Amsterdam until 06:00 the next morning; the time at home runs from there to the next session's
 * day. Sessions dated after today are left out.
 */
export function bagPeriods(
  sessions: readonly { number: number; date: Date }[],
  now: number,
): BagPeriod[] {
  const played = sessions
    .map((session) => ({ number: session.number, start: amsterdamTime(session.date, 0) }))
    .filter((session) => session.start <= now)
    .toSorted((left, right) => left.start - right.start)
  const periods: BagPeriod[] = []
  for (const [index, session] of played.entries()) {
    const next = played[index + 1]
    const nextDay = new Date(session.start + DAY + DAY / 2)
    const eveningEnd = Math.min(
      amsterdamTime(nextDay, EVENING_ENDS_AT),
      next?.start ?? Number.POSITIVE_INFINITY,
    )
    const running = !next && eveningEnd > now
    periods.push({
      key: `s${session.number}`,
      kind: 'session',
      label: `Session ${session.number}, ${dayText(session.start)}`,
      start: session.start,
      ...(running ? {} : { end: eveningEnd }),
    })
    if (running || (next && next.start <= eveningEnd)) continue
    periods.push({
      key: `h${session.number}`,
      kind: 'home',
      label: next
        ? `At home between sessions ${session.number} and ${next.number}`
        : `At home since session ${session.number}`,
      start: eveningEnd,
      ...(next ? { end: next.start } : {}),
    })
  }
  return [...periods.toReversed(), ALL_RECORDED]
}

/** The period a URL names, or the newest one. */
export const periodOf = (periods: readonly BagPeriod[], key: string | undefined) =>
  periods.find((period) => period.key === key) ?? periods[0] ?? ALL_RECORDED

const within = (period: BagPeriod, at: number) =>
  at >= period.start && (period.end === undefined || at < period.end)

/** From when bags are on record: the store's start, or the oldest entry when that is older. */
export const recordedSince = (entries: readonly { at: number }[]) =>
  entries.reduce((since, entry) => Math.min(since, entry.at), BAG_LOG_STARTS)

/**
 * What the period misses: nothing, its start (the log began partway through), or all of it (it
 * ended before the log began).
 */
export function unrecordedPart(period: BagPeriod, since: number): 'none' | 'start' | 'all' {
  if (period.kind === 'all' || period.start >= since) return 'none'
  return period.end !== undefined && period.end <= since ? 'all' : 'start'
}

// --- The log as lines ---------------------------------------------------------------------------

/** A log entry by whose bag it is: a PC's or a ship's, see `bag-owners.ts`. */
export type LoggedEntry = Pick<
  BagLogEntry,
  'at' | 'source' | 'person' | 'undoes' | 'items' | 'coins'
> & {
  _id: string
  owner: string
  /** The bag on the other side of a hand-over. */
  other?: string
}

type ItemStep = { item: ItemRef; by: number }
type CoinSteps = Partial<Record<Coin, number>>

/**
 * One thing that happened: a change to one bag, or a hand-over from `owner` to `to` (the two
 * entries the store wrote for it). A hand-over's steps count what moved, above 0.
 */
export type LogLine = {
  /** The id of its first entry. */
  id: string
  at: number
  source: BagLogEntry['source']
  /** Whose code made it, when the store recorded that. */
  person?: string
  owner: string
  /** Who got it, when `owner` handed it over. */
  to?: string
  /** The other bag of a hand-over whose second entry is missing: only this side is known. */
  other?: string
  items: ItemStep[]
  coins: CoinSteps
  /** The entries behind it: one, or the giver's and the taker's. */
  entries: LoggedEntry[]
  /** The entry this took back. */
  undoes?: string
  /** The steps of it a later change took back, by `stepKeys`. */
  taken: ReadonlySet<string>
  /** The one step it was narrowed to, by `stepsOf`: taking it back takes back only that. */
  step?: string
}

/**
 * What `undoes` holds: a log entry's id, or `<id>#<step>` when one of its several steps was taken
 * back. The store compares the whole string, so it refuses the same step twice and nothing else.
 */
const STEP_MARK = '#'

const coinKey = (coin: Coin) => `purse:${coin}`

/** One name for each thing a line changed: an item's id, or `purse:gp`. */
export const stepKeys = (line: Pick<LogLine, 'items' | 'coins'>): string[] => [
  ...line.items.map((step) => itemId(step.item)),
  ...COINS.filter((coin) => line.coins[coin]).map(coinKey),
]

/** Whether every step of a line was taken back. */
export const isTakenBack = (line: Pick<LogLine, 'items' | 'coins' | 'taken'>) =>
  stepKeys(line).every((key) => line.taken.has(key))

/** A line as one line for each thing it changed, each to take back on its own. */
export function stepsOf(line: LogLine): LogLine[] {
  return stepKeys(line).map((step) => {
    const coin = COINS.find((candidate) => coinKey(candidate) === step)
    return {
      ...line,
      items: line.items.filter((candidate) => itemId(candidate.item) === step),
      coins: coin ? { [coin]: line.coins[coin] } : {},
      step,
    }
  })
}

const stepsKey = (items: readonly ItemStep[], coins: CoinSteps, sign: 1 | -1) =>
  JSON.stringify([
    items.map((step) => [itemId(step.item), sign * step.by]).toSorted(),
    COINS.map((coin) => sign * (coins[coin] ?? 0)),
  ])

/** Whether two entries are the two sides of one hand-over. */
/**
 * What one half of a hand-over is told by: who gave, who took, who did it and what went over. Two
 * entries are the halves of one hand-over when one's key, with its steps turned around, is the
 * other's, and they were saved within a second.
 */
const halfKey = (owner: string, other: string, entry: LoggedEntry, sign: 1 | -1) =>
  `${owner}>${other}>${entry.source}>${stepsKey(entry.items, entry.coins, sign)}`

const gives = (entry: LoggedEntry) =>
  (entry.items[0]?.by ?? COINS.map((coin) => entry.coins[coin]).find(Boolean) ?? 0) < 0

/** The log as lines, newest first: each hand-over's two entries as one line. */
export function logLines(entries: readonly LoggedEntry[]): LogLine[] {
  // oxlint-disable-next-line no-underscore-dangle -- Convex names every document's id `_id`
  const idOf = (entry: LoggedEntry) => entry._id
  // Newest first: a take-back that was itself taken back no longer counts.
  const taken = new Map<string, Set<string>>()
  for (const entry of entries.toSorted((left, right) => right.at - left.at)) {
    if (!entry.undoes) continue
    const [target = '', only] = entry.undoes.split(STEP_MARK)
    const undone = taken.get(idOf(entry))
    const steps = stepKeys(entry).filter(
      (key) => !undone?.has(key) && (only === undefined || key === only),
    )
    if (steps.length === 0) continue
    const so = taken.get(target) ?? new Set<string>()
    taken.set(target, so)
    for (const key of steps) so.add(key)
  }
  // Each entry under what its other half would look like, so a pair is found without going
  // through the whole log for every entry.
  const halves = new Map<string, LoggedEntry[]>()
  for (const entry of entries) {
    if (!entry.other) continue
    const key = halfKey(entry.owner, entry.other, entry, -1)
    const alike = halves.get(key)
    if (alike) alike.push(entry)
    else halves.set(key, [entry])
  }
  const paired = new Set<string>()
  const lines: LogLine[] = []
  for (const entry of entries) {
    if (paired.has(idOf(entry))) continue
    const partner = entry.other
      ? halves
          .get(halfKey(entry.other, entry.owner, entry, 1))
          ?.find(
            (candidate) =>
              candidate !== entry &&
              !paired.has(idOf(candidate)) &&
              Math.abs(entry.at - candidate.at) <= 1000,
          )
      : undefined
    if (partner) paired.add(idOf(partner))
    const [giver, taker] = partner && !gives(entry) ? [partner, entry] : [entry, partner]
    const both = taker ? [giver, taker] : [giver]
    const undoes = both.find((side) => side.undoes)?.undoes?.split(STEP_MARK)[0]
    lines.push({
      id: idOf(giver),
      at: giver.at,
      source: giver.source,
      ...(giver.person ? { person: giver.person } : {}),
      owner: giver.owner,
      ...(taker ? { to: taker.owner } : giver.other ? { other: giver.other } : {}),
      items: taker ? giver.items.map((step) => ({ ...step, by: -step.by })) : giver.items,
      coins: taker
        ? Object.fromEntries(Object.entries(giver.coins).map(([coin, by]) => [coin, -by]))
        : giver.coins,
      entries: both,
      ...(undoes ? { undoes } : {}),
      taken: new Set(both.flatMap((side) => [...(taken.get(idOf(side)) ?? [])])),
    })
  }
  return lines.toSorted((left, right) => right.at - left.at)
}

export type LineFilter = {
  period?: BagPeriod
  /** Lines that touch this bag. */
  owner?: string
  by?: BagLogEntry['source']
  /** Lines that move this item, by its id (`equipment:rope`). */
  item?: string
  /** Lines that change a purse. */
  coins?: boolean
}

export function filterLines(lines: readonly LogLine[], filter: LineFilter): LogLine[] {
  return lines.filter(
    (line) =>
      (!filter.period || within(filter.period, line.at)) &&
      (!filter.owner || line.owner === filter.owner || line.to === filter.owner) &&
      (!filter.by || line.source === filter.by) &&
      (!filter.item || line.items.some((step) => itemId(step.item) === filter.item)) &&
      (!filter.coins || COINS.some((coin) => line.coins[coin])),
  )
}

// --- Taking a line back -------------------------------------------------------------------------

export type Bag = { inventory: readonly InventoryEntry[]; coins: Readonly<Record<Coin, number>> }

/** What the campaign's item list says about an item, by its id. */
export type ItemFacts = (id: string) => { name: string; unique?: boolean; container?: boolean }

/** One bag's part of a change the DM makes, with the change that undoes it. */
export type BagWrite = {
  owner: string
  change: SheetChange
  undo: SheetChange
  /** The bag the things went to or came from. */
  other?: string
  /** The log entry this takes back. */
  undoes?: string
}

export type TakeBack = {
  writes: BagWrite[]
  /**
   * Where the bags no longer allow taking the line back as it was logged: what is missing, and
   * where a choice had to be made. Empty when the line comes back exactly.
   */
  notes: string[]
}

/** The change that turns one bag into another, or nothing when they hold the same in the same place. */
export function bagDiff(before: Bag, after: Bag): SheetChange | undefined {
  const sheet = freshSheet(0)
  return changeBetween(
    { ...sheet, inventory: [...before.inventory], coins: { ...before.coins } },
    { ...sheet, inventory: [...after.inventory], coins: { ...after.coins } },
  )
}

type Working = { name: string; inventory: InventoryEntry[]; coins: Record<Coin, number> }

const holdsThings = (inventory: readonly InventoryEntry[], id: string) =>
  inventory.some((entry) => entry.in === id)

/**
 * Takes up to `count` of an item out of a bag: what is on the character first, then what is in
 * their containers. A container that holds things stays.
 */
function takeSome(bag: Working, id: string, count: number) {
  const stacks = bag.inventory
    .filter((entry) => itemId(entry.item) === id)
    .toSorted((left, right) => Number(left.in !== ON_YOU) - Number(right.in !== ON_YOU))
  const full = stacks.filter((entry) => holdsThings(bag.inventory, entry.id))
  const free = stacks.filter((entry) => !full.includes(entry))
  const held = free.reduce((sum, entry) => sum + entry.count, 0)
  let left = count
  for (const entry of free) {
    if (left === 0) break
    const taken = Math.min(entry.count, left)
    left -= taken
    bag.inventory = stepItem(bag.inventory, entry, -taken)
  }
  return {
    taken: count - left,
    /** Some of it stays, and it was in several places: which place it left is a choice. */
    chose: free.length > 1 && held > count,
    /** Containers of this item that stay because they hold things. */
    full: left > 0 ? full.length : 0,
  }
}

/** Puts `count` of an item in a bag: with more of it when there is some, else on the character. */
function putSome(
  bag: Working,
  item: ItemRef,
  count: number,
  facts: ItemFacts,
  newId: () => string,
) {
  const id = itemId(item)
  const stacks = bag.inventory.filter((entry) => itemId(entry.item) === id)
  const kind = facts(id)
  if (kind.unique && stacks.length) return { put: 0, chose: false }
  if (kind.container) {
    for (let more = 0; more < count; more++)
      bag.inventory = [
        ...bag.inventory,
        { id: newId(), item, in: ON_YOU, count: 1, attuned: false },
      ]
    return { put: count, chose: false }
  }
  const into =
    stacks.find((entry) => entry.in === ON_YOU) ??
    stacks[0] ??
    ({ id: stackId(item, ON_YOU), item, in: ON_YOU } as const)
  bag.inventory = stepItem(bag.inventory, into, count)
  return { put: count, chose: stacks.length > 1 }
}

/**
 * How to take a line back with the bags as they are now. The log only knows counts, so what came
 * in is taken off the character first and then out of their containers, and what left goes back
 * with more of the same or on the character. Whatever has since been used, handed on or put in a
 * container that now holds things is left alone and named in `notes`. A hand-over goes back from
 * the taker to the giver, only as far as the taker still has it. A line narrowed to one step
 * (`stepsOf`) takes back that step and nothing else.
 */
export function takeBack(
  line: LogLine,
  bags: Readonly<Record<string, Bag & { name: string }>>,
  facts: ItemFacts,
  newId: () => string,
): TakeBack {
  const notes: string[] = []
  const working = (owner: string): Working | undefined => {
    const bag = bags[owner]
    return bag && { name: bag.name, inventory: [...bag.inventory], coins: { ...bag.coins } }
  }
  const from = working(line.owner)
  const to = line.to ? working(line.to) : undefined
  if (!from || (line.to && !to)) return { writes: [], notes: ['That bag is gone.'] }

  /** Takes `count` of an item away from a bag and says what could not be taken. */
  const remove = (bag: Working, item: ItemRef, count: number) => {
    const { name } = facts(itemId(item))
    const { taken, chose, full } = takeSome(bag, itemId(item), count)
    if (full)
      notes.push(
        `${bag.name}’s ${name} holds other things, so it stays. Empty it or remove it on the board.`,
      )
    else if (taken === 0) notes.push(`${bag.name} no longer has ${name}.`)
    else if (taken < count)
      notes.push(`${bag.name} has only ${taken} of the ${count} ${name} left.`)
    if (chose)
      notes.push(
        `${bag.name} keeps ${name} in more than one place. Loose ones go first, then what is in a container.`,
      )
    return taken
  }
  const add = (bag: Working, item: ItemRef, count: number) => {
    if (count === 0) return 0
    const { name } = facts(itemId(item))
    const { put, chose } = putSome(bag, item, count, facts, newId)
    if (put === 0) notes.push(`${bag.name} already has ${name}, and there is only one.`)
    if (chose)
      notes.push(
        `${bag.name} keeps ${name} in more than one place. The log doesn’t say where it was, so it goes with the first.`,
      )
    return put
  }
  const takeCoins = (bag: Working, coin: Coin, count: number) => {
    const taken = Math.min(bag.coins[coin], count)
    bag.coins[coin] -= taken
    if (taken < count)
      notes.push(
        taken
          ? `${bag.name} has only ${taken} of the ${count} ${coin} left.`
          : `${bag.name} has no ${coin} left.`,
      )
    return taken
  }

  // Loose things first, so a container that came with them is empty by the time it goes.
  const items = line.items.toSorted(
    (left, right) =>
      Number(Boolean(facts(itemId(left.item)).container)) -
      Number(Boolean(facts(itemId(right.item)).container)),
  )
  if (to) {
    for (const { item, by } of items) {
      const kind = facts(itemId(item))
      if (kind.unique && from.inventory.some((entry) => itemId(entry.item) === itemId(item))) {
        notes.push(`${from.name} already has ${kind.name}, and there is only one.`)
        continue
      }
      add(from, item, remove(to, item, by))
    }
    for (const coin of COINS) {
      const by = line.coins[coin]
      if (by) from.coins[coin] += takeCoins(to, coin, by)
    }
    if (items.length > 1 && items.some(({ item }) => facts(itemId(item)).container))
      notes.push(`What was inside goes back to ${from.name} loose, not in the container.`)
  } else {
    for (const { item, by } of items) {
      if (by > 0) remove(from, item, by)
      else add(from, item, -by)
    }
    for (const coin of COINS) {
      const by = line.coins[coin]
      if (!by) continue
      if (by > 0) takeCoins(from, coin, by)
      else from.coins[coin] -= by
    }
  }

  const writes = [
    { owner: line.owner, bag: from, other: line.to ?? line.other },
    ...(to && line.to ? [{ owner: line.to, bag: to, other: line.owner }] : []),
  ].flatMap(({ owner, bag, other }): BagWrite[] => {
    const before = bags[owner]!
    const change = bagDiff(before, bag)
    const undo = bagDiff(bag, before)
    /* oxlint-disable no-underscore-dangle -- Convex names every document's id `_id` */
    const entry = line.entries.find((candidate) => candidate.owner === owner)
    // An entry of one step is taken back whole, so the store also knows when that is undone.
    const undoes =
      entry &&
      (line.step && stepKeys(entry).length > 1 ? `${entry._id}${STEP_MARK}${line.step}` : entry._id)
    /* oxlint-enable no-underscore-dangle */
    return change && undo
      ? [{ owner, change, undo, ...(other ? { other } : {}), ...(undoes ? { undoes } : {}) }]
      : []
  })
  return { writes, notes }
}

/** "+10 Torch", "−3 Oil", "+500 gp": a line's steps as words. A hand-over's steps carry no sign. */
export function stepTexts(
  line: Pick<LogLine, 'items' | 'coins' | 'to'>,
  facts: ItemFacts,
): { text: string; by: number; item?: string }[] {
  const signed = (by: number) => (line.to ? `${by.toLocaleString('en')}` : signedCount(by))
  return [
    ...line.items.map(({ item, by }) => ({
      item: itemId(item),
      by,
      text: `${signed(by)} ${facts(itemId(item)).name}`,
    })),
    ...COINS.flatMap((coin) => {
      const by = line.coins[coin]
      return by ? [{ by, text: `${signed(by)} ${coin}` }] : []
    }),
  ]
}

/** "+10" or "−3", with a real minus sign. */
export const signedCount = (by: number) =>
  `${by > 0 ? '+' : by < 0 ? '−' : '±'}${Math.abs(by).toLocaleString('en')}`
