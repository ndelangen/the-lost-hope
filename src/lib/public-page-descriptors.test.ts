import { describe, expect, it } from 'vitest'

import { DEFAULT_LOCATION_ILLUSTRATION } from '#/definitions/media'
import { INDEXED_COLLECTIONS, allEntities, getEntity } from '#/lib/campaign'
import {
  locationIllustrationImageCandidate,
  PRERENDERED_PUBLIC_PAGE_DESCRIPTORS,
  PUBLIC_PAGE_DESCRIPTORS,
  publicEntityPageDescriptor,
  publicPageDescriptor,
  validatePublicPageDescriptors,
} from '#/lib/public-page-descriptors'
import { canonicalUrl, publicPageHead, socialImagePath } from '#/lib/public-page-metadata'

describe('public page descriptors', () => {
  it('exhaustively projects 18 non-entity pages and every record with a page of its own', () => {
    const detailCount = INDEXED_COLLECTIONS.reduce(
      (count, kind) => count + allEntities(kind).length,
      0,
    )
    expect(detailCount).toBe(565)
    expect(PUBLIC_PAGE_DESCRIPTORS).toHaveLength(18 + detailCount)
    expect(validatePublicPageDescriptors()).toEqual([])
  })

  it('gives the Novel an illustrated card and leaves page queries to the server', () => {
    const novel = publicPageDescriptor('/novel')!
    expect(novel.imageCandidate).toBe('/assets/scenes/month-long-boat-journey.webp')
    expect(socialImagePath(novel)).toMatch(/^\/social-previews\/novel\.[a-f0-9]{16}\.jpg$/u)
    expect(PRERENDERED_PUBLIC_PAGE_DESCRIPTORS).not.toContain(novel)
  })

  it('gives a session the art and summary of the events players saw in it', () => {
    const pulse = publicEntityPageDescriptor('session', 'the-pulse-and-the-boarding')!
    expect(pulse.imageCandidate).toBe('/assets/scenes/the-hand-comes-for-jim.webp')
    expect(pulse.description).toMatch(/^Day 24 · 17 events\. First: .+\. Last: .+\.$/u)

    // A session whose events have no pictures shows where its first event happened.
    const aboard = publicEntityPageDescriptor('session', 'aboard-ride-the-lightning')!
    expect(aboard.imageCandidate).toBe(
      '/assets/locations/ride-the-lightning-main-deck-illustration.webp',
    )
    expect(aboard.description).toBe(
      'Day 24: Hand Breakers meet the party aboard Ride the Lightning.',
    )
  })

  it('round-trips every detail page to its canonical entity', () => {
    for (const page of PUBLIC_PAGE_DESCRIPTORS) {
      if (!page.entity) continue
      expect(getEntity(page.entity.kind, page.entity.slug)?.data.name).toBe(page.title)
      expect(publicEntityPageDescriptor(page.entity.kind, page.entity.slug)).toBe(page)
    }
  })

  it('aligns canonical, social and structured metadata', () => {
    for (const page of PUBLIC_PAGE_DESCRIPTORS) {
      const head = publicPageHead(page)
      const canonical = canonicalUrl(page.path)
      const image = canonicalUrl(socialImagePath(page))
      expect(head.links).toEqual([{ rel: 'canonical', href: canonical }])
      expect(head.meta).toContainEqual({ property: 'og:url', content: canonical })
      expect(head.meta).toContainEqual({ property: 'og:image', content: image })
      expect(head.meta).toContainEqual({ name: 'twitter:image', content: image })
    }
  })

  it('uses real location art for social previews but never the placeholder', () => {
    expect(locationIllustrationImageCandidate(DEFAULT_LOCATION_ILLUSTRATION)).toBeUndefined()
    expect(locationIllustrationImageCandidate('/assets/locations/fairhaven.webp')).toBe(
      '/assets/locations/fairhaven.webp',
    )
    expect(publicEntityPageDescriptor('location', 'fairhaven')?.imageCandidate).toBe(
      '/assets/locations/fairhaven-illustration.webp',
    )
    expect(publicEntityPageDescriptor('location', 'world')?.imageCandidate).toBe(
      '/assets/locations/world-illustration.webp',
    )
  })
})
