import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'Rustmoor Guildhall Main Hall',
  illustration: '/assets/locations/rustmoor-guildhall-main-hall-illustration.webp',
  icon: 'gi/GiIonicColumn',
  type: 'district',
  parent: refs.locations.rustmoor_guildhall,
  at: [416, 848],
  notes: [
    [
      'The double-height main hall of the ',
      refs.locations.rustmoor_guildhall,
      ', entered by the double doors from the plaza. A red runner leads up its middle, the long counter stands along its west side, and scaffolding still stands in its north-east corner. Tall windows in the east wall look out over ',
      refs.locations.the_old_battlefield,
      '. The gallery runs round its north and west sides.',
    ],
  ],
})
