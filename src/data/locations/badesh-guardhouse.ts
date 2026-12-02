import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'Badesh Guardhouse',
  illustration: '/assets/locations/badesh-guardhouse-illustration.webp',
  icon: 'gi/GiGuardedTower',
  type: 'building',
  parent: refs.locations.badesh,
  at: [1454, 600],
  notes: [
    [
      'The stone guardhouse of ',
      refs.locations.badesh,
      ', with cells, by the north road into town.',
    ],
  ],
})
