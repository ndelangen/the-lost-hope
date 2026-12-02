import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'Rustmoor Guildhall Gallery',
  illustration: '/assets/locations/rustmoor-guildhall-gallery-illustration.webp',
  icon: 'gi/GiStairs',
  type: 'district',
  parent: refs.locations.rustmoor_guildhall,
  at: [1069, 624],
  notes: [
    [
      'The upper floor of the ',
      refs.locations.rustmoor_guildhall,
      ': a wooden balcony walkway round two sides of the open main hall, reached by the stair on the west side.',
    ],
  ],
})
