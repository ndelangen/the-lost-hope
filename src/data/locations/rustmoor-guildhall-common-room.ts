import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'Rustmoor Guildhall Common Room',
  illustration: '/assets/locations/rustmoor-guildhall-common-room-illustration.webp',
  icon: 'lucide/Beer',
  type: 'district',
  parent: refs.locations.rustmoor_guildhall,
  at: [384, 176],
  notes: [
    [
      'The common room of the ',
      refs.locations.rustmoor_guildhall,
      ', with a bar along its north wall and round tables. It opens off the north end of the main hall.',
    ],
  ],
})
