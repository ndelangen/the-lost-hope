import { describe, expect, it } from 'vitest'

import { loadMonsterPrinting } from './load-monster'
import { ownedCreatureOf } from './owned-creatures'
import { companionBlock } from './play-prototype-companion'
import { sheetFor } from './play-prototype-sheet'

describe('Devan’s steed', () => {
  it('takes its numbers from the library stat block, the slot and Devan’s own spell numbers', async () => {
    const sheet = sheetFor('devan')!
    const source = sheet.companionSource!
    const printing = (await loadMonsterPrinting(
      { ref: 'monster', key: source.monster },
      { ref: 'publication', key: source.publication },
    ))!
    const owned = ownedCreatureOf(printing.owned!.publication, printing.owned!.monster)!
    // Devan's data doesn't say which form his steed takes; the test picks the celestial one.
    const steed = companionBlock(printing.printing.stats, owned, sheet, 2, 'celestial')
    expect(steed).toMatchObject({ ac: 12, maxHp: 25, speed: '60 ft.' })
    const slam = steed.abilities.find((ability) => ability.key === 'otherworldly-slam')!
    expect(slam).toMatchObject({ group: 'damage', when: 'Action' })
    expect(slam.summary).toContain(`+${sheet.spellAttack}`)
    expect(steed.abilities.find((ability) => ability.key === 'healing-touch')).toMatchObject({
      group: 'healing',
      uses: 1,
    })
    expect(companionBlock(printing.printing.stats, owned, sheet, 3, undefined).maxHp).toBe(35)
  })
})
