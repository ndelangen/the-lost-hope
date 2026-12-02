import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'Dranzig Family Home',
  illustration: '/assets/locations/dranzig-family-home-illustration.webp',
  icon: 'gi/GiHut',
  type: 'building',
  parent: refs.locations.badesh,
  at: [2550, 1035],
  notes: [
    [
      'The family farmstead of ',
      refs.pcs.victor_dranzig,
      ': a log farmhouse and barn at the edge of a pasture east of the stream, on a track off the coast road.',
    ],
  ],
})
