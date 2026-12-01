import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'Mortimer’s Shop',
  icon: 'gi/GiBubblingFlask',
  illustration: '/assets/locations/mortimer-s-shop-illustration.webp',
  type: 'building',
  parent: refs.locations.fairhaven,
  at: [1950, 760],
  notes: [
    [
      'An exceptionally high-end potion brewery and shop operated by ',
      refs.npcs.mortimer_mafioso,
      '.',
    ],
  ],
})
