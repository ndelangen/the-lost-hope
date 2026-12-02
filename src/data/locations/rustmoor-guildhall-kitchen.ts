import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'Rustmoor Guildhall Kitchen',
  illustration: '/assets/locations/rustmoor-guildhall-kitchen-illustration.webp',
  icon: 'gi/GiCauldron',
  type: 'district',
  parent: refs.locations.rustmoor_guildhall,
  at: [160, 176],
  notes: [
    [
      'The kitchen of the ',
      refs.locations.rustmoor_guildhall,
      ', behind the bar of the common room, with a hearth and a back door to the west.',
    ],
  ],
})
