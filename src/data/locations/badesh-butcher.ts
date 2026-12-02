import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'Badesh Butcher',
  illustration: '/assets/locations/badesh-butcher-illustration.webp',
  icon: 'gi/GiMeatCleaver',
  type: 'building',
  parent: refs.locations.badesh,
  at: [720, 1160],
  notes: [
    [
      'The butcher of ',
      refs.locations.badesh,
      ', with a slaughter yard and pens on the west edge of town, near the pastures.',
    ],
  ],
})
