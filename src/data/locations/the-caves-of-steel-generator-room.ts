import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'Caves of Steel Generator Room',
  illustration: '/assets/locations/the-caves-of-steel-generator-room-illustration.webp',
  icon: 'gi/GiPowerGenerator',
  type: 'building',
  parent: refs.locations.the_caves_of_steel,
  at: [2036, 1440],
  notes: [
    [
      'The generator that powers ',
      refs.locations.the_caves_of_steel,
      ' and all its artificial light. It burns Arcane Dust.',
    ],
  ],
})
