import { describe, expect, it } from 'vitest'

import { spells } from './library-spells'
import { campaignPickablePcs } from './play-pickable'
import { sheetFor } from './player-sheet-build'
import { SPELL_GISTS } from './spell-gists'

describe('spell gists', () => {
  it('has a line for every spell on a playable sheet', () => {
    const missing = campaignPickablePcs().flatMap(({ key }) =>
      Object.values(sheetFor(key)?.sheetSpells ?? {})
        .filter((spell) => !spell.gist)
        .map((spell) => `${key}: ${spell.key}`),
    )
    expect(missing).toEqual([])
  })

  it('names library spells only, in a line that fits a phone twice over', () => {
    const entries = Object.entries(SPELL_GISTS)
    expect(entries.filter(([key]) => !spells[key])).toEqual([])
    expect(entries.filter(([, gist]) => gist.length > 110)).toEqual([])
  })
})
