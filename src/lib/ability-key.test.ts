import { expect, it } from 'vitest'

import { countedUses } from './ability-key'

it('counts shared uses under the ability that has them', () => {
  const sense = { key: 'sense', name: 'Sense', timing: 'bonus action', uses: 2 }
  const smite = { key: 'smite', name: 'Smite', timing: 'no action', sharesUses: 'sense' }
  const all = [sense, smite]
  expect(countedUses(smite, all)).toEqual({ key: 'bonus action:Sense', uses: 2 })
  expect(countedUses(sense, all)).toEqual(countedUses(smite, all))
})
