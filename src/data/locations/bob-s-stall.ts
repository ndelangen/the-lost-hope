import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'Bob’s Stall',
  illustration: '/assets/locations/bob-s-stall-illustration.webp',
  icon: 'gi/GiShop',
  type: 'building',
  parent: refs.locations.the_flying_whale,
  at: [1700, 940],
  notes: [
    [
      'A market stall operated by ',
      refs.npcs.bob_the_merchant,
      ', who presents his enormous stock from inside ',
      refs.beasts.mimic_chest,
      '.',
    ],
  ],
})
