import { describe, expect, it } from 'vitest'

import { refs } from '#/data/generated/refs'
import { resolveRef, reverseLinks } from '#/lib/campaign'

import { searchLibraryText } from './library-text'
import { searchCampaign, searchLibraryNames } from './site-search'

const ids = (result: { groups: { hits: { id: string }[] }[] }) =>
  result.groups.flatMap(({ hits }) => hits.map(({ id }) => id))

describe('site search', () => {
  it('ranks a name match first', async () => {
    const found = await searchCampaign('ring of hunger', { dm: false })
    expect(found.groups[0]?.hits[0]?.id).toBe('item/ring-of-hunger')
  })

  it('gives each hit a line, a picture and a day where it has them', async () => {
    const found = (await searchCampaign('jim', { dm: false })).groups.flatMap((group) => group.hits)
    const jim = found.find(({ id }) => id === 'pc/jim')!
    expect(jim.detail).toBeTruthy()
    expect(jim.picture).toMatch(/\S/)
    expect(found.find(({ group }) => group === 'event')?.when).toMatch(/^Day \d+$/)
  })

  it('puts the thing itself before what is named after it', async () => {
    const found = await searchCampaign('light', { dm: false })
    const best = found.groups.toSorted((a, b) => b.hits[0]!.score - a.hits[0]!.score)[0]!.hits[0]
    expect(best?.id).toBe('npc/light-13th-marshal')
  })

  it('forgives a typo', async () => {
    expect(ids(await searchCampaign('rustmor', { dm: false }))).toContain('location/rustmoor')
    expect(ids(await searchCampaign('rustmor', { dm: false, fuzzy: false }))).not.toContain(
      'location/rustmoor',
    )
  })

  it('finds records by the names of what they point at', async () => {
    const light = resolveRef(refs.npcs.light_13th_marshal)!
    const source = reverseLinks(light.kind, light.slug)[0]!.entity
    const found = ids(await searchCampaign(light.data.name, { dm: false }))
    expect(found).toContain(`${source.kind}/${source.slug}`)
  })

  it('keeps unmet records and DM-only text out of player search', async () => {
    expect(ids(await searchCampaign('knukkles', { dm: false, fuzzy: false }))).toEqual([])
    // Fix's background says someone is "actively hunting him". Players never see it, so no
    // record they can find holds all three words.
    expect((await searchCampaign('actively hunting him', { dm: false })).partial).toBe(true)
    expect(ids(await searchCampaign('actively hunting him', { dm: true }))).toContain('pc/fix')
  })

  it('finds unmet records, scenes and arcs in DM mode, linking to their DM pages', async () => {
    const found = await searchCampaign('knukkles', { dm: true })
    const knukkles = found.groups
      .flatMap(({ hits }) => hits)
      .find(({ id }) => id === 'npc/knukkles')
    expect(knukkles).toMatchObject({ unmet: true, href: '/dm/npcs/knukkles' })
    const groups = (await searchCampaign('scene', { dm: true })).groups.map(
      ({ group }) => group.key,
    )
    expect(groups).toContain('scene')
  })

  it('lists library entries and spells by name, campaign records apart', async () => {
    expect(ids(await searchLibraryNames('beholdr', { dm: false }))).toContain('monsters/beholder')
    const fireball = await searchLibraryNames('fireball', { dm: false })
    expect(fireball.groups[0]?.group.key).toBe('library:spells')
  })

  it('searches the library through its printed text', async () => {
    // Neither word is in the cloak's name or summary.
    const found = await searchLibraryText('stealth hood', { dm: false })
    expect(ids(found)).toContain('items/cloak-of-elvenkind')
    expect(
      ids(
        await searchLibraryText('stealth hood', {
          dm: false,
          groups: new Set(['library:spells' as const]),
        }),
      ),
    ).not.toContain('items/cloak-of-elvenkind')
  }, 60_000)
})
