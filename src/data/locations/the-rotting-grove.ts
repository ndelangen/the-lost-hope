import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'The Rotting Grove',
  illustration: '/assets/locations/the-rotting-grove-illustration.webp',
  icon: 'gi/GiDeadWood',
  type: 'wilderness',
  parent: refs.locations.verdant_haven,
  at: [1360, 170],
  notes: [
    [
      'A stand of trees in the forest north-east of ',
      refs.locations.verdant_haven,
      ', among the oldest in the forest.',
    ],
  ],
})
