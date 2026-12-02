import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'Badesh Church',
  illustration: '/assets/locations/badesh-church-illustration.webp',
  icon: 'lucide/Church',
  type: 'building',
  parent: refs.locations.badesh,
  at: [1460, 890],
  notes: [
    [
      'A wooden log church with a bell tower on the north side of the central square of ',
      refs.locations.badesh,
      '.',
    ],
  ],
})
