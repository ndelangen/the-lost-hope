import type { PlayState } from './play-prototype'

/**
 * The short undo history of the player sheet prototype: the last changes the player made, each
 * with the state from before it, so a mistake three taps back can still be taken back.
 */
export type HistoryEntry = { id: number; said: string; before: PlayState }

/** How many changes the sheet remembers. */
export const HISTORY_LIMIT = 10

/** Remember a change, newest first, and forget the oldest past the limit. */
export function remember(
  history: readonly HistoryEntry[],
  said: string,
  before: PlayState,
): HistoryEntry[] {
  const id = (history[0]?.id ?? 0) + 1
  return [{ id, said, before }, ...history].slice(0, HISTORY_LIMIT)
}

/**
 * Take a change back, and every change made after it with it: the sheet returns to how it was
 * just before that change.
 */
export function undoTo(history: readonly HistoryEntry[], id: number) {
  const index = history.findIndex((entry) => entry.id === id)
  if (index < 0) return undefined
  return { state: history[index]!.before, history: history.slice(index + 1) }
}
