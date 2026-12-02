import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'Rustmoor Guildhall Storeroom',
  illustration: '/assets/locations/rustmoor-guildhall-storeroom-illustration.webp',
  icon: 'gi/GiWoodenCrate',
  type: 'district',
  parent: refs.locations.rustmoor_guildhall,
  at: [160, 816],
  notes: [
    [
      'The storeroom of the ',
      refs.locations.rustmoor_guildhall,
      ', full of crates and building supplies.',
    ],
  ],
})
