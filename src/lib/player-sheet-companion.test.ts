import { describe, expect, it } from 'vitest'

import { loadMonsterPrinting } from './load-monster'
import { ownedCreatureOf } from './owned-creatures'
import { sheetFor } from './player-sheet-build'
import { beastBlock, companionBlock } from './player-sheet-companion'

describe('Devan’s steed', () => {
  it('takes its numbers from the library stat block, the slot and Devan’s own spell numbers', async () => {
    const sheet = sheetFor('devan')!
    const source = sheet.companionSource!
    if (source.kind !== 'library') throw new Error('Devan’s steed is a library creature')
    const printing = (await loadMonsterPrinting(
      { ref: 'monster', key: source.monster },
      { ref: 'publication', key: source.publication },
    ))!
    const owned = ownedCreatureOf(printing.owned!.publication, printing.owned!.monster)!
    const casting = sheet.sheetSpells.find_steed!.yours!
    // Devan's data doesn't say which form his steed takes; the test picks the celestial one.
    const steed = companionBlock(printing.printing.stats, owned, sheet, casting, 2, 'celestial')
    expect(steed).toMatchObject({ ac: 12, maxHp: 25, speed: '60 ft.' })
    const slam = steed.abilities.find((ability) => ability.key === 'otherworldly-slam')!
    expect(slam).toMatchObject({ group: 'damage', when: 'Action' })
    expect(slam.summary).toContain(`+${casting.attack}`)
    expect(steed.abilities.find((ability) => ability.key === 'healing-touch')).toMatchObject({
      group: 'healing',
      uses: 1,
    })
    expect(companionBlock(printing.printing.stats, owned, sheet, casting, 3, undefined).maxHp).toBe(
      35,
    )
  })
})

describe('Cassian’s Wolfie', () => {
  it('is kept, not summoned, and runs on the beast’s own stat block', () => {
    const sheet = sheetFor('cassian_veyl')!
    expect(sheet.companion).toEqual({ name: 'Wolfie' })
    const source = sheet.companionSource!
    if (source.kind !== 'beast') throw new Error('Wolfie is a campaign beast')
    const wolfie = beastBlock(source.stats)
    expect(wolfie).toMatchObject({ ac: 14, speed: '40 ft.' })
    expect(wolfie.maxHp).toBeGreaterThan(0)
    expect(wolfie.abilities.map((ability) => ability.key)).toContain('bite')
  })
})
