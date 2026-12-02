import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'Mountain Top',
  illustration: '/assets/locations/mountain-top-illustration.webp',
  icon: 'gi/GiMountaintop',
  type: 'landmark',
  parent: refs.locations.reve,
  at: [2060, 1170],
  notes: [
    [
      'The mountain summit, home of ',
      refs.npcs.misha,
      ', the ',
      refs.npcs.dragon_of_the_mountain,
      ', and their ',
      refs.beasts.dragon_children,
      '.',
    ],
  ],
  map: { url: '/assets/locations/mountain-top.png', width: 1200, height: 800 },
})
