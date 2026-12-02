import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'Badesh Dock',
  illustration: '/assets/locations/badesh-dock-illustration.webp',
  icon: 'gi/GiHarborDock',
  type: 'landmark',
  parent: refs.locations.badesh,
  at: [1336, 1540],
  notes: [
    [
      'The single timber dock of ',
      refs.locations.badesh,
      ', where ',
      refs.locations.the_boat_to_fairhaven,
      ' ties up. It lands on a small open landing at the foot of the main street.',
    ],
  ],
})
