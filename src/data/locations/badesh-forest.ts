import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'Forest Near Badesh',
  illustration: '/assets/locations/badesh-forest-illustration.webp',
  icon: 'gi/GiForest',
  type: 'wilderness',
  parent: refs.locations.reve,
  at: [1300, 1700],
  notes: [
    [
      'A forest between the ',
      refs.locations.mountain_top,
      ' landing zone and the town of ',
      refs.locations.badesh,
      '.',
    ],
  ],
  map: { url: '/assets/locations/forest-near-badesh.png', width: 1200, height: 800 },
})
