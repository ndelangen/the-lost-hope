import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'Rustmoor Guildhall Bunk Room',
  illustration: '/assets/locations/rustmoor-guildhall-bunk-room-illustration.webp',
  icon: 'gi/GiBunkBeds',
  type: 'district',
  parent: refs.locations.rustmoor_guildhall,
  at: [928, 688],
  notes: [
    [
      'The bunk room on the gallery of the ',
      refs.locations.rustmoor_guildhall,
      '. It is not finished: the bunks are bare frames, with no mattresses or bedding yet.',
    ],
  ],
})
