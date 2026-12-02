import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'Rustmoor Guildhall Records Room',
  illustration: '/assets/locations/rustmoor-guildhall-records-room-illustration.webp',
  icon: 'lucide/BookOpen',
  type: 'district',
  parent: refs.locations.rustmoor_guildhall,
  at: [1312, 176],
  notes: [
    [
      'A room on the gallery of the ',
      refs.locations.rustmoor_guildhall,
      ', lined with shelves of ledgers.',
    ],
  ],
})
