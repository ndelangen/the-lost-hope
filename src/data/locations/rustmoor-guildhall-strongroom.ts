import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'Rustmoor Guildhall Strongroom',
  illustration: '/assets/locations/rustmoor-guildhall-strongroom-illustration.webp',
  icon: 'gi/GiStrongbox',
  type: 'district',
  parent: refs.locations.rustmoor_guildhall,
  at: [160, 528],
  notes: [
    [
      'An office with an iron strongbox in the ',
      refs.locations.rustmoor_guildhall,
      ', entered from behind the counter of the main hall.',
    ],
  ],
})
