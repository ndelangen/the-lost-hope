import { describe, expect, it } from 'vitest'

import { decodeResponsiveImage, type ResponsiveImageManifest } from '#/lib/responsive-images'

const manifest: ResponsiveImageManifest = {
  widths: [[32, 384, 768]],
  images: { '/assets/a.webp': ['https://media.example/derived/abc', 1536, 1024, 0] },
}

describe('decodeResponsiveImage', () => {
  it('spells out each copy from the shared address and the picture shape', () => {
    expect(decodeResponsiveImage(manifest, '/assets/a.webp')).toEqual({
      width: 1536,
      height: 1024,
      candidates: [
        { src: 'https://media.example/derived/abc.w32.jpg', width: 32, height: 21 },
        { src: 'https://media.example/derived/abc.w384.jpg', width: 384, height: 256 },
        { src: 'https://media.example/derived/abc.w768.jpg', width: 768, height: 512 },
      ],
    })
  })

  it('knows nothing of a picture missing from the list', () => {
    expect(decodeResponsiveImage(manifest, '/assets/b.webp')).toBeUndefined()
  })
})
