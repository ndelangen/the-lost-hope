import { describe, expect, it } from 'vitest'

import { freshState, type PlayRules } from './play-prototype'
import { HISTORY_LIMIT, remember, undoTo, type HistoryEntry } from './play-prototype-history'

const rules: PlayRules = {
  maxHp: 10,
  slots: [],
  limited: {},
  pools: {},
  hitDice: [],
  conModifier: 0,
  preparedLimit: 0,
  spells: {},
}
const at = (hp: number) => ({ ...freshState(rules), hp })

describe('the undo history', () => {
  it('remembers the newest change first and forgets past the limit', () => {
    let history: HistoryEntry[] = []
    for (let hp = 1; hp <= HISTORY_LIMIT + 3; hp++) history = remember(history, `hp ${hp}`, at(hp))
    expect(history).toHaveLength(HISTORY_LIMIT)
    expect(history[0]!.said).toBe(`hp ${HISTORY_LIMIT + 3}`)
    expect(new Set(history.map((entry) => entry.id)).size).toBe(HISTORY_LIMIT)
  })

  it('takes a change back together with everything after it', () => {
    const history = remember(remember(remember([], 'one', at(10)), 'two', at(8)), 'three', at(5))
    const undone = undoTo(history, history[1]!.id)!
    expect(undone.state.hp).toBe(8)
    expect(undone.history.map((entry) => entry.said)).toEqual(['one'])
    expect(undoTo(history, 99)).toBeUndefined()
  })
})
