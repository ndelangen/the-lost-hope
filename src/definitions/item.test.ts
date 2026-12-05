import { describe, expect, it } from 'vitest'

import { create as createItem } from './item'

describe('Item', () => {
  it('represents unknown ownership and carrying explicitly', () => {
    const item = createItem({
      name: 'Unclaimed Relic',
      icon: 'gi/GiRock',
      category: 'Other',
      currentOwner: null,
      carriedBy: null,
      craftedBy: null,
    })

    expect(item.currentOwner).toBeNull()
    expect(item.carriedBy).toBeNull()
    expect(item.craftedBy).toBeNull()
  })

  it('refuses a PC as holder: what a PC holds is on their live sheet', () => {
    const relic = { name: 'Relic', icon: 'gi/GiRock', category: 'Other' as const, craftedBy: null }
    const pc = { ref: 'pc' as const, key: 'devan' }
    expect(() => createItem({ ...relic, currentOwner: pc, carriedBy: null })).toThrow(/live sheet/)
    expect(() => createItem({ ...relic, currentOwner: null, carriedBy: pc })).toThrow(/live sheet/)
  })
})
