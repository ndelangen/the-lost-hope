import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'Verdant Haven Landing',
  illustration: '/assets/locations/verdant-haven-landing-illustration.webp',
  icon: 'gi/GiBeachBucket',
  type: 'landmark',
  parent: refs.locations.verdant_haven,
  at: [930, 90],
  notes: [
    [
      'A sandy shore a good walk north of the village, where boats can be run up on the beach. A footpath leads inland to ',
      refs.locations.verdant_haven,
      '.',
    ],
  ],
})
