import { describe, expect, it } from 'vitest'

import { CLASS_KEYS } from '#/definitions/character-class'

import { CRAFT_OF, CRAFTS, PLAIN_LOOK, readLook, sheetLook } from './player-sheet-look'

describe('the look of a sheet', () => {
  it('gives every class a craft', () => {
    for (const key of CLASS_KEYS) expect(CRAFTS).toContain(CRAFT_OF[key])
  })

  it('takes the class with the most levels, and the other as an inlay', () => {
    expect(
      sheetLook([
        { class: 'artificer', level: 4 },
        { class: 'wizard', level: 3 },
      ]),
    ).toEqual({ craft: 'forged', class: 'artificer', inlay: 'wizard' })
    expect(
      sheetLook([
        { class: 'fighter', level: 1 },
        { class: 'rogue', level: 5 },
      ]),
    ).toEqual({ craft: 'sly', class: 'rogue', inlay: 'fighter' })
  })

  it('takes the class named first when the levels are the same or unknown', () => {
    expect(
      sheetLook([
        { class: 'warlock', level: 3 },
        { class: 'paladin', level: 3 },
      ]),
    ).toEqual({ craft: 'occult', class: 'warlock', inlay: 'paladin' })
    expect(sheetLook([{ class: 'bard' }, { class: 'cleric' }])).toEqual({
      craft: 'sly',
      class: 'bard',
      inlay: 'cleric',
    })
  })

  it('has no inlay for one class, and is plain without any', () => {
    expect(sheetLook([{ class: 'paladin', level: 5 }])).toEqual({
      craft: 'sworn',
      class: 'paladin',
    })
    expect(sheetLook([])).toEqual(PLAIN_LOOK)
    expect(sheetLook(undefined)).toEqual(PLAIN_LOOK)
  })

  it('reads a stored look back, and is plain for one it does not know', () => {
    const look = sheetLook([
      { class: 'rogue', level: 5 },
      { class: 'fighter', level: 1 },
    ])
    expect(readLook(JSON.parse(JSON.stringify(look)))).toEqual(look)
    expect(readLook({ class: 'warlock', inlay: 'pirate' })).toEqual({
      craft: 'occult',
      class: 'warlock',
    })
    // The craft is worked out from the class, never trusted from storage.
    expect(readLook({ craft: 'sly', class: 'paladin' })).toEqual({
      craft: 'sworn',
      class: 'paladin',
    })
    expect(readLook({ class: 'pirate' })).toEqual(PLAIN_LOOK)
    expect(readLook('forged')).toEqual(PLAIN_LOOK)
    expect(readLook(null)).toEqual(PLAIN_LOOK)
  })
})
