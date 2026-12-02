import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'Rustmoor Guildhall Office',
  illustration: '/assets/locations/rustmoor-guildhall-office-illustration.webp',
  icon: 'gi/GiDesk',
  type: 'district',
  parent: refs.locations.rustmoor_guildhall,
  at: [992, 176],
  notes: [
    [
      'An office on the gallery of the ',
      refs.locations.rustmoor_guildhall,
      ', with a desk and a map table.',
    ],
  ],
})
