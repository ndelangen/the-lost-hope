import {
  hitDiceLeft,
  pactLeft,
  poolLeft,
  slotsLeft,
  usesLeft,
  type PlayState,
} from './player-sheet'
import type { Sheet } from './player-sheet-build'

/** One thing a rest changed: what it is, and what it went from and to. */
export type RestLine = { name: string; from: string; to: string }

/** Everything a rest gave back or took off, from the state before and after it. */
export function restLines(before: PlayState, after: PlayState, sheet: Sheet): RestLine[] {
  const line = (name: string, read: (state: PlayState) => string | number): RestLine[] => {
    const [from, to] = [String(read(before)), String(read(after))]
    return from === to ? [] : [{ name, from, to }]
  }
  return [
    ...line('Hit points', (state) => state.hp),
    ...line('Temp HP', (state) => state.temp),
    ...sheet.slots.flatMap((_, index) =>
      line(`Level ${index + 1} slots`, (state) => slotsLeft(state, sheet, index + 1)),
    ),
    ...(sheet.pact ? line('Pact Magic slots', (state) => pactLeft(state, sheet)) : []),
    ...Object.values(sheet.limited).flatMap(({ key, name }) =>
      line(name, (state) => usesLeft(state, sheet, key)),
    ),
    ...sheet.healingPools.flatMap(({ key, name }) =>
      line(name, (state) => poolLeft(state, sheet, key)),
    ),
    ...sheet.hitDice.flatMap(({ die }) =>
      line(`Hit dice (d${die})`, (state) => hitDiceLeft(state, sheet, die)),
    ),
    ...line('Heroic Inspiration', (state) => (state.inspiration ? 'yes' : 'no')),
    ...line('Exhaustion', (state) => state.exhaustion),
    ...line('Concentration', (state) =>
      state.concentration ? (sheet.sheetSpells[state.concentration.spell]?.name ?? 'yes') : 'none',
    ),
  ]
}
