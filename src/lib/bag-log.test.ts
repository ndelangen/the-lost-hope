import { describe, expect, it } from 'vitest'

import {
  applyChange,
  freshSheet,
  ON_YOU,
  stackId,
  type InventoryEntry,
  type ItemRef,
} from '../../convex/model'
import {
  ALL_RECORDED,
  amsterdamTime,
  BAG_LOG_STARTS,
  bagPeriods,
  filterLines,
  isTakenBack,
  linesByPeriod,
  logLines,
  periodOf,
  recordedSince,
  stepsOf,
  stepTexts,
  takeBack,
  unrecordedPart,
  type Bag,
  type ItemFacts,
  type LoggedEntry,
} from './bag-log'

const gear = (key: string): ItemRef => ({ ref: 'equipment', key })
const rope = gear('rope')
const torch = gear('torch')
const pack = gear('backpack')
const crown: ItemRef = { ref: 'item', key: 'crown' }

const facts: ItemFacts = (id) => ({
  name: id.slice(id.indexOf(':') + 1),
  ...(id === 'equipment:backpack' ? { container: true } : {}),
  ...(id === 'item:crown' ? { unique: true } : {}),
})

const held = (item: ItemRef, count = 1, into = ON_YOU): InventoryEntry => ({
  id: stackId(item, into),
  item,
  in: into,
  count,
  attuned: false,
})
const container = (id: string, into = ON_YOU): InventoryEntry => ({
  id,
  item: pack,
  in: into,
  count: 1,
  attuned: false,
})
const purse = (gp = 0) => ({ cp: 0, sp: 0, gp, pp: 0 })
const bag = (name: string, inventory: InventoryEntry[] = [], gp = 0): Bag & { name: string } => ({
  name,
  inventory,
  coins: purse(gp),
})

let made = 0
const entry = (fields: Partial<LoggedEntry> & { owner: string; at: number }): LoggedEntry => ({
  _id: `e${++made}`,
  source: 'player',
  items: [],
  coins: {},
  ...fields,
})

/** A bag after a write, as the store would apply it. */
const after = (before: Bag, change: Parameters<typeof applyChange>[1]): Bag => {
  const next = applyChange(
    { ...freshSheet(0), inventory: [...before.inventory], coins: { ...before.coins } },
    change,
    0,
  )
  return { inventory: next.inventory, coins: next.coins }
}

const at = (iso: string) => new Date(iso).getTime()

describe('Amsterdam time', () => {
  it('reads a day’s hour on Amsterdam’s clock, winter and summer', () => {
    expect(amsterdamTime(new Date('2026-12-22'), 0)).toBe(at('2026-12-21T23:00:00Z'))
    expect(amsterdamTime(new Date('2026-12-23'), 6)).toBe(at('2026-12-23T05:00:00Z'))
    expect(amsterdamTime(new Date('2026-07-02'), 6)).toBe(at('2026-07-02T04:00:00Z'))
  })
})

describe('periods', () => {
  const sessions = [
    { number: 19, date: new Date('2026-12-03') },
    { number: 20, date: new Date('2026-12-22') },
    { number: 21, date: new Date('2027-01-14') },
  ]

  it('lists the time at home since the last session first, then each evening and gap', () => {
    const periods = bagPeriods(sessions, at('2026-12-27T10:00:00Z'))
    expect(periods.map((period) => period.key)).toEqual(['h20', 's20', 'h19', 's19', 'all'])
    expect(periods[0]).toEqual({
      key: 'h20',
      kind: 'home',
      label: 'At home since session 20',
      start: at('2026-12-23T05:00:00Z'),
    })
    expect(periods[1]).toMatchObject({
      label: 'Session 20, 22 Dec',
      start: at('2026-12-21T23:00:00Z'),
      end: at('2026-12-23T05:00:00Z'),
    })
    expect(periods[2]).toMatchObject({
      label: 'At home between sessions 19 and 20',
      start: at('2026-12-04T05:00:00Z'),
      end: at('2026-12-21T23:00:00Z'),
    })
  })

  it('keeps a session evening open until 06:00 the next morning', () => {
    const periods = bagPeriods(sessions, at('2026-12-23T01:30:00Z'))
    expect(periods[0]).toEqual({
      key: 's20',
      kind: 'session',
      label: 'Session 20, 22 Dec',
      start: at('2026-12-21T23:00:00Z'),
    })
  })

  it('picks the period a URL names, or the newest', () => {
    const periods = bagPeriods(sessions, at('2026-12-27T10:00:00Z'))
    expect(periodOf(periods, 's20').key).toBe('s20')
    expect(periodOf(periods, 'nonsense').key).toBe('h20')
    expect(periodOf(periods, undefined).key).toBe('h20')
    expect(periodOf(periods, 'all')).toBe(ALL_RECORDED)
  })

  it('says how much of a period was never recorded', () => {
    const [home, evening, before] = bagPeriods(sessions, at('2026-12-28T10:00:00Z'))
    expect(recordedSince([])).toBe(BAG_LOG_STARTS)
    expect(unrecordedPart(home!, BAG_LOG_STARTS)).toBe('start')
    expect(unrecordedPart(evening!, BAG_LOG_STARTS)).toBe('all')
    expect(unrecordedPart(before!, BAG_LOG_STARTS)).toBe('all')
    expect(unrecordedPart(ALL_RECORDED, BAG_LOG_STARTS)).toBe('none')
    const since = recordedSince([{ at: at('2026-12-22T19:40:00Z') }])
    expect(unrecordedPart(evening!, since)).toBe('start')
    expect(unrecordedPart(home!, since)).toBe('none')
  })
})

describe('the log as lines', () => {
  it('reads the two entries of a hand-over as one line, giver first', () => {
    const lines = logLines([
      entry({ owner: 'auren', at: 10, coins: { gp: 50 }, other: 'swift' }),
      entry({ owner: 'swift', at: 10, coins: { gp: -50 }, other: 'auren' }),
      entry({ owner: 'devan', at: 20, source: 'dm', items: [{ item: rope, by: 1 }] }),
    ])
    expect(lines).toHaveLength(2)
    expect(lines[0]).toMatchObject({ owner: 'devan', source: 'dm' })
    expect(isTakenBack(lines[0]!)).toBe(false)
    expect(lines[1]).toMatchObject({ owner: 'swift', to: 'auren', coins: { gp: 50 } })
    expect(lines[1]!.entries.map((side) => side.owner)).toEqual(['swift', 'auren'])
    expect(stepTexts(lines[1]!, facts).map((step) => step.text)).toEqual(['50 gp'])
    expect(stepTexts(lines[0]!, facts).map((step) => step.text)).toEqual(['+1 rope'])
  })

  it('marks a line taken back, and not once that take-back was undone', () => {
    const came = entry({ owner: 'devan', at: 1, items: [{ item: rope, by: 1 }] })
    const back = entry({
      owner: 'devan',
      at: 2,
      source: 'dm',
      items: [{ item: rope, by: -1 }],
      undoes: came._id,
    })
    expect(logLines([came, back]).map(isTakenBack)).toEqual([false, true])
    const again = entry({
      owner: 'devan',
      at: 3,
      source: 'dm',
      items: [{ item: rope, by: 1 }],
      undoes: back._id,
    })
    const lines = logLines([came, back, again])
    expect(lines.map(isTakenBack)).toEqual([false, true, false])
    expect(lines[0]!.undoes).toBe(back._id)
  })

  it('narrows by character, maker, item and period, and groups by period', () => {
    const periods = bagPeriods(
      [{ number: 20, date: new Date('2026-12-22') }],
      at('2026-12-27T10:00:00Z'),
    )
    const lines = logLines([
      entry({
        owner: 'devan',
        at: at('2026-12-22T20:00:00Z'),
        source: 'dm',
        items: [{ item: rope, by: 1 }],
      }),
      entry({ owner: 'auren', at: at('2026-12-25T20:00:00Z'), items: [{ item: torch, by: 2 }] }),
      entry({ owner: 'auren', at: at('2026-12-26T20:00:00Z'), coins: { gp: 5 } }),
    ])
    expect(filterLines(lines, { owner: 'auren' })).toHaveLength(2)
    expect(filterLines(lines, { by: 'dm' })).toHaveLength(1)
    expect(filterLines(lines, { item: 'equipment:torch' })).toHaveLength(1)
    expect(filterLines(lines, { coins: true })).toHaveLength(1)
    expect(filterLines(lines, { period: periods[1]! })).toHaveLength(1)
    expect(
      linesByPeriod(lines, periods).map((group) => [group.period.key, group.lines.length]),
    ).toEqual([
      ['h20', 2],
      ['s20', 1],
    ])
  })
})

describe('one step of a line', () => {
  const came = entry({
    owner: 'devan',
    at: 1,
    items: [
      { item: rope, by: 2 },
      { item: torch, by: 10 },
    ],
    coins: { gp: 4 },
  })

  it('splits a line into one line for each thing it changed', () => {
    const steps = stepsOf(logLines([came])[0]!)
    expect(steps.map((step) => step.step)).toEqual([
      'equipment:rope',
      'equipment:torch',
      'purse:gp',
    ])
    expect(steps.map((step) => stepTexts(step, facts).map((text) => text.text))).toEqual([
      ['+2 rope'],
      ['+10 torch'],
      ['+4 gp'],
    ])
  })

  it('takes back only that step, and names the step in what it undoes', () => {
    const devan = bag('Devan', [held(rope, 3), held(torch, 10)], 9)
    const [, torches] = stepsOf(logLines([came])[0]!)
    const plan = takeBack(torches!, { devan }, facts, () => 'c-new')
    expect(plan.notes).toEqual([])
    expect(plan.writes[0]!.undoes).toBe(`${came._id}#equipment:torch`)
    expect(after(devan, plan.writes[0]!.change)).toEqual({
      inventory: [held(rope, 3)],
      coins: purse(9),
    })
  })

  it('takes an entry of one step back whole, so undoing that is known to the store', () => {
    const one = entry({ owner: 'devan', at: 1, items: [{ item: torch, by: 10 }] })
    const devan = bag('Devan', [held(torch, 10)])
    const [step] = stepsOf(logLines([one])[0]!)
    expect(takeBack(step!, { devan }, facts, () => 'c-new').writes[0]!.undoes).toBe(one._id)
  })

  it('marks only the step that was taken back, until that is undone', () => {
    const back = entry({
      owner: 'devan',
      at: 2,
      source: 'dm',
      items: [{ item: torch, by: -10 }],
      undoes: `${came._id}#equipment:torch`,
    })
    const [taken, first] = logLines([came, back])
    expect([...first!.taken]).toEqual(['equipment:torch'])
    expect(isTakenBack(first!)).toBe(false)
    expect(taken!.undoes).toBe(came._id)
    const again = entry({
      owner: 'devan',
      at: 3,
      source: 'dm',
      items: [{ item: torch, by: 10 }],
      undoes: back._id,
    })
    expect([...logLines([came, back, again])[2]!.taken]).toEqual([])
  })

  it('counts a whole take-back for every step it put back', () => {
    const back = entry({
      owner: 'devan',
      at: 2,
      source: 'dm',
      items: [
        { item: rope, by: -2 },
        { item: torch, by: -10 },
      ],
      coins: { gp: -4 },
      undoes: came._id,
    })
    expect(isTakenBack(logLines([came, back])[1]!)).toBe(true)
  })
})

describe('taking a line back', () => {
  const newId = () => 'c-new'
  const line = (fields: Partial<LoggedEntry> & { owner: string }) =>
    logLines([entry({ at: 1, ...fields })])[0]!

  it('takes out what came in, exactly', () => {
    const devan = bag('Devan', [held(rope, 3)], 9)
    const plan = takeBack(
      line({ owner: 'devan', items: [{ item: rope, by: 2 }], coins: { gp: 4 } }),
      { devan },
      facts,
      newId,
    )
    expect(plan.notes).toEqual([])
    expect(plan.writes).toHaveLength(1)
    expect(plan.writes[0]).toMatchObject({ owner: 'devan', undoes: expect.any(String) })
    const next = after(devan, plan.writes[0]!.change)
    expect(next).toEqual({ inventory: [held(rope, 1)], coins: purse(5) })
    expect(after(next, plan.writes[0]!.undo)).toEqual({
      inventory: devan.inventory,
      coins: purse(9),
    })
  })

  it('finds an item that was moved into a container since', () => {
    const devan = bag('Devan', [container('c1'), held(rope, 2, 'c1')])
    const plan = takeBack(
      line({ owner: 'devan', items: [{ item: rope, by: 2 }] }),
      { devan },
      facts,
      newId,
    )
    expect(plan.notes).toEqual([])
    expect(after(devan, plan.writes[0]!.change).inventory).toEqual([container('c1')])
  })

  it('says so when the item is split over containers and it has to choose', () => {
    const devan = bag('Devan', [held(rope, 1), container('c1'), held(rope, 5, 'c1')])
    const plan = takeBack(
      line({ owner: 'devan', items: [{ item: rope, by: 2 }] }),
      { devan },
      facts,
      newId,
    )
    expect(plan.notes).toEqual([
      'Devan keeps rope in more than one place. Loose ones go first, then what is in a container.',
    ])
    expect(after(devan, plan.writes[0]!.change).inventory).toEqual([
      container('c1'),
      held(rope, 4, 'c1'),
    ])
  })

  it('takes what is left of something partly used, and says how much', () => {
    const devan = bag('Devan', [held(torch, 3)])
    const plan = takeBack(
      line({ owner: 'devan', items: [{ item: torch, by: 10 }] }),
      { devan },
      facts,
      newId,
    )
    expect(plan.notes).toEqual(['Devan has only 3 of the 10 torch left.'])
    expect(after(devan, plan.writes[0]!.change).inventory).toEqual([])
  })

  it('does nothing when it was all used or handed on, and says why', () => {
    const plan = takeBack(
      line({ owner: 'devan', items: [{ item: torch, by: 10 }], coins: { gp: 5 } }),
      { devan: bag('Devan') },
      facts,
      newId,
    )
    expect(plan.writes).toEqual([])
    expect(plan.notes).toEqual(['Devan no longer has torch.', 'Devan has no gp left.'])
  })

  it('leaves a container that now holds things', () => {
    const devan = bag('Devan', [container('c1'), held(rope, 1, 'c1')])
    const plan = takeBack(
      line({ owner: 'devan', items: [{ item: pack, by: 1 }] }),
      { devan },
      facts,
      newId,
    )
    expect(plan.writes).toEqual([])
    expect(plan.notes[0]).toMatch(/holds other things, so it stays/)
  })

  it('puts back what left: with more of the same, as a new container, never a second unique', () => {
    const devan = bag('Devan', [container('c1'), held(rope, 1, 'c1'), held(crown)])
    const plan = takeBack(
      line({
        owner: 'devan',
        items: [
          { item: rope, by: -2 },
          { item: pack, by: -1 },
          { item: crown, by: -1 },
          { item: torch, by: -4 },
        ],
        coins: { gp: -7 },
      }),
      { devan },
      facts,
      newId,
    )
    expect(plan.notes).toEqual(['Devan already has crown, and there is only one.'])
    const next = after(devan, plan.writes[0]!.change)
    expect(next.coins.gp).toBe(7)
    expect(next.inventory).toEqual(
      expect.arrayContaining([
        held(rope, 3, 'c1'),
        container('c-new'),
        held(crown),
        held(torch, 4),
      ]),
    )
    expect(next.inventory).toHaveLength(5)
  })

  it('sends a hand-over back from the taker to the giver, as far as the taker still has it', () => {
    const [handed] = logLines([
      entry({
        owner: 'swift',
        at: 1,
        items: [{ item: torch, by: -5 }],
        coins: { gp: -50 },
        other: 'auren',
      }),
      entry({
        owner: 'auren',
        at: 1,
        items: [{ item: torch, by: 5 }],
        coins: { gp: 50 },
        other: 'swift',
      }),
    ])
    const bags = { swift: bag('Swift', [], 10), auren: bag('Auren', [held(torch, 2)], 80) }
    const plan = takeBack(handed!, bags, facts, newId)
    expect(plan.notes).toEqual(['Auren has only 2 of the 5 torch left.'])
    expect(plan.writes.map((write) => [write.owner, write.other])).toEqual([
      ['swift', 'auren'],
      ['auren', 'swift'],
    ])
    expect(after(bags.swift, plan.writes[0]!.change)).toEqual({
      inventory: [held(torch, 2)],
      coins: purse(60),
    })
    expect(after(bags.auren, plan.writes[1]!.change)).toEqual({ inventory: [], coins: purse(30) })
  })
})
