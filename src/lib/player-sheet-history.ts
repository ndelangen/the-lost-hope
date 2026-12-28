import type { SheetChange } from '../../convex/model'

/**
 * The short undo history of the player sheet: the last changes the player made, each with the
 * change that takes it back, so a mistake three taps back can still be undone. Taking a change
 * back applies its inverse to the live sheet; whatever someone else changed meanwhile stays.
 */
export type HistoryEntry = {
  id: number
  said: string
  undo: SheetChange
  /** What to say instead while the player hides what `said` gives away: how a death save went. */
  veiled?: string
}

/** How many changes the sheet remembers. */
export const HISTORY_LIMIT = 10

/** Remember a change, newest first, and forget the oldest past the limit. */
export function remember(
  history: readonly HistoryEntry[],
  said: string,
  undo: SheetChange,
  veiled?: string,
): HistoryEntry[] {
  const id = (history[0]?.id ?? 0) + 1
  return [{ id, said, undo, ...(veiled ? { veiled } : {}) }, ...history].slice(0, HISTORY_LIMIT)
}

/** A change as the undo list says it: veiled while the player hides how such changes went. */
export const saidOf = (entry: Pick<HistoryEntry, 'said' | 'veiled'>, veil: boolean) =>
  (veil && entry.veiled) || entry.said

/**
 * Take a change back, and every change made after it with it: the inverse changes to apply, the
 * newest first, and the history that is left.
 */
export function undoTo(history: readonly HistoryEntry[], id: number) {
  const index = history.findIndex((entry) => entry.id === id)
  if (index < 0) return undefined
  return {
    changes: history.slice(0, index + 1).map((entry) => entry.undo),
    history: history.slice(index + 1),
  }
}
