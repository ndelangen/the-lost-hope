import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'Badesh Square',
  illustration: '/assets/locations/badesh-square-illustration.webp',
  icon: 'gi/GiCrossroad',
  type: 'landmark',
  parent: refs.locations.badesh,
  at: [1400, 1050],
  notes: [
    [
      'The central square of ',
      refs.locations.badesh,
      ', where the main street from the dock meets the roads west and east.',
    ],
  ],
})
