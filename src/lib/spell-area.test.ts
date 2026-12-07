import { describe, expect, it } from 'vitest'

import { spellArea } from './spell-area'

describe('spellArea', () => {
  it('reads cubes, spheres, cones and emanations', () => {
    expect(spellArea(['Each creature in a 15-foot Cube originating from you'])).toEqual({
      shape: 'cube',
      size: 15,
    })
    expect(spellArea(['a 20-foot-radius Sphere centered on a point'])).toEqual({
      shape: 'sphere',
      size: 20,
    })
    expect(spellArea(['in a 60-foot Cone'])).toEqual({ shape: 'cone', size: 60 })
    expect(spellArea(['a 10-foot Emanation'])).toEqual({ shape: 'emanation', size: 10 })
  })

  it('reads a line’s length and width in either order', () => {
    expect(spellArea(['forming a 100-foot-long, 5-foot-wide Line blasts'])).toEqual({
      shape: 'line',
      size: 100,
      width: 5,
    })
    expect(spellArea(['a sunbeam in a 5-foot-wide, 60-foot-long Line'])).toEqual({
      shape: 'line',
      size: 60,
      width: 5,
    })
  })

  it('finds nothing in a spell without a sized area', () => {
    expect(spellArea(['One creature you can see makes a Wisdom saving throw.'])).toBeUndefined()
  })
})
