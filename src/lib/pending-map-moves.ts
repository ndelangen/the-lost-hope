import { useSyncExternalStore } from 'react'

/**
 * Places the DM dragged on a map that the campaign data does not show yet. Agents edit the shared
 * checkout while the DM works, and one can write over a saved move, so the browser keeps every
 * move until the data holds it. Each move remembers the map size it was made on, so a map
 * repainted at another size still places it right.
 */
export type PendingMove = {
  /** The moved place's key in `refs.locations`. */
  key: string
  slug: string
  name: string
  /** The location whose map it was moved on. */
  mapKey: string
  mapName: string
  /** The map's size in pixels when the DM moved it. */
  mapSize: readonly [number, number]
  at: readonly [number, number]
  /** Where the data had it before the move. */
  from?: readonly [number, number]
  /** Why the last save did not go through. */
  error?: string
}

type MapAsset = { width: number; height: number }

/** A move's spot on the map as it is now, scaled if the map was repainted at another size. */
export function moveOnMap(move: PendingMove, asset: MapAsset): [number, number] {
  const [width, height] = move.mapSize
  if (width === asset.width && height === asset.height) return [move.at[0], move.at[1]]
  return [
    Math.round((move.at[0] * asset.width) / width),
    Math.round((move.at[1] * asset.height) / height),
  ]
}

const samePoint = (a: readonly number[] | undefined, b: readonly number[]) =>
  a !== undefined && a[0] === b[0] && a[1] === b[1]

/**
 * The moves the data already holds. `recordFor` gives a place's current `at` and the size of its
 * parent's map, as the page has them loaded.
 */
export function appliedMoves(
  moves: readonly PendingMove[],
  recordFor: (move: PendingMove) => { at?: readonly number[]; asset?: MapAsset } | undefined,
): PendingMove[] {
  return moves.filter((move) => {
    const record = recordFor(move)
    return record?.asset !== undefined && samePoint(record.at, moveOnMap(move, record.asset))
  })
}

const point = (at: readonly number[]) => `[${at[0]}, ${at[1]}]`

/** A prompt an agent can follow to write the moves into the campaign data exactly. */
export function agentPrompt(moves: readonly PendingMove[]): string {
  const maps = new Map<string, PendingMove[]>()
  for (const move of moves) {
    const group = maps.get(move.mapKey) ?? []
    group.push(move)
    maps.set(move.mapKey, group)
  }
  return [
    "Write these map moves from the DM into the campaign data of The Lost Hope (src/data/locations/). They are the DM's own placements of places on a location's map: set each place's `at` to exactly the value given, even where another change has touched the same line since.",
    '',
    ...[...maps.values()].flatMap((group) => {
      const [first] = group
      return [
        `On the map of ${first.mapName} (refs.locations.${first.mapKey}), ${first.mapSize[0]} by ${first.mapSize[1]} pixels:`,
        ...group.map(
          (move) =>
            `- ${move.name} (refs.locations.${move.key}): at: ${point(move.at)}${move.from ? ` (the data had ${point(move.from)})` : ''}`,
        ),
        '',
      ]
    }),
    "If a map's `map.width` and `map.height` are no longer the size given, scale that map's values by the same factors and round them. Change only the `at` fields, run `bun run verify`, and commit only those files, named by explicit path. Do not push.",
  ].join('\n')
}

const STORAGE_KEY = 'thelosthope:pending-map-moves'

const listeners = new Set<() => void>()
let cache: { text: string | null; moves: PendingMove[] } | undefined

function read(): PendingMove[] {
  if (typeof localStorage === 'undefined') return []
  const text = localStorage.getItem(STORAGE_KEY)
  if (cache?.text === text) return cache.moves
  let moves: PendingMove[] = []
  try {
    const parsed: unknown = text ? JSON.parse(text) : []
    if (Array.isArray(parsed)) moves = parsed as PendingMove[]
  } catch {
    moves = []
  }
  cache = { text, moves }
  return moves
}

function write(moves: readonly PendingMove[]) {
  if (moves.length === 0) localStorage.removeItem(STORAGE_KEY)
  else localStorage.setItem(STORAGE_KEY, JSON.stringify(moves))
  for (const listener of listeners) listener()
}

/** Keeps a move, replacing an earlier one of the same place. */
export function keepMove(move: PendingMove) {
  write([...read().filter((other) => other.key !== move.key), move])
}

export function markMoveFailed(key: string, error: string | undefined) {
  write(read().map((move) => (move.key === key ? { ...move, error } : move)))
}

export function forgetMoves(keys: readonly string[]) {
  const gone = new Set(keys)
  if (read().some((move) => gone.has(move.key))) write(read().filter((move) => !gone.has(move.key)))
}

const subscribe = (listener: () => void) => {
  listeners.add(listener)
  const onStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY) listener()
  }
  window.addEventListener('storage', onStorage)
  return () => {
    listeners.delete(listener)
    window.removeEventListener('storage', onStorage)
  }
}

const NONE: PendingMove[] = []

/** Every move the data does not show yet, kept in this browser across reloads and tabs. */
export function usePendingMoves(): PendingMove[] {
  return useSyncExternalStore(subscribe, read, () => NONE)
}
