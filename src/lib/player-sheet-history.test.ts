import { describe, expect, it } from 'vitest'

import { HISTORY_LIMIT, remember, saidOf, undoTo, type HistoryEntry } from './player-sheet-history'

/** The change that takes back losing this many hit points. */
const back = (hp: number) => ({ step: { hp } })

describe('the undo history', () => {
  it('remembers the newest change first and forgets past the limit', () => {
    let history: HistoryEntry[] = []
    for (let hp = 1; hp <= HISTORY_LIMIT + 3; hp++)
      history = remember(history, `hp ${hp}`, back(hp))
    expect(history).toHaveLength(HISTORY_LIMIT)
    expect(history[0]!.said).toBe(`hp ${HISTORY_LIMIT + 3}`)
    expect(new Set(history.map((entry) => entry.id)).size).toBe(HISTORY_LIMIT)
  })

  it('takes a change back together with everything after it, the newest first', () => {
    const history = remember(
      remember(remember([], 'one', back(1)), 'two', back(2)),
      'three',
      back(3),
    )
    const undone = undoTo(history, history[1]!.id)!
    expect(undone.changes).toEqual([back(3), back(2)])
    expect(undone.history.map((entry) => entry.said)).toEqual(['one'])
    expect(undoTo(history, 99)).toBeUndefined()
  })

  it('says a veiled change in its veiled words only while the player hides them', () => {
    const [save, hit] = remember(
      remember([], 'You took 4 damage.', back(4)),
      'Death save: failure.',
      {},
      'Death save noted.',
    )
    expect(saidOf(save!, false)).toBe('Death save: failure.')
    expect(saidOf(save!, true)).toBe('Death save noted.')
    expect(saidOf(hit!, true)).toBe('You took 4 damage.')
  })
})
