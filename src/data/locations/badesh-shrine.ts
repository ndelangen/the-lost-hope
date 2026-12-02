import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'Badesh Shrine',
  illustration: '/assets/locations/badesh-shrine-illustration.webp',
  icon: 'gi/GiCrystalShrine',
  type: 'landmark',
  parent: refs.locations.badesh,
  at: [330, 956],
  notes: [
    [
      'A small roadside shrine on the west road out of ',
      refs.locations.badesh,
      ', between the pastures.',
    ],
  ],
})
