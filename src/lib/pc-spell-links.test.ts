import { describe, expect, it } from 'vitest'

import pcs from '#/data/pcs/_index'

import { playablePc } from './pc-build'
import { pcSpellLinks } from './pc-spell-links'

describe('pcSpellLinks', () => {
  it('names the spell each of Cassian’s abilities writes out, and the spells none does', () => {
    const links = pcSpellLinks(playablePc(pcs.cassian_veyl))
    expect(links.byAbility['hideous-laughter']).toEqual({ ref: 'spell', key: 'hideous_laughter' })
    expect(links.unwritten.map((spell) => spell.key)).toContain('guidance')
    expect(links.unwritten.map((spell) => spell.key)).not.toContain('hex')
  })

  it('finds nothing on a creature’s stat block', () => {
    expect(pcSpellLinks(undefined)).toEqual({ byAbility: {}, unwritten: [] })
  })
})
