import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'Badesh Well',
  illustration: '/assets/locations/badesh-well-illustration.webp',
  icon: 'gi/GiWell',
  type: 'landmark',
  parent: refs.locations.badesh,
  at: [1458, 1030],
  notes: [['The town well in the middle of the central square of ', refs.locations.badesh, '.']],
})
