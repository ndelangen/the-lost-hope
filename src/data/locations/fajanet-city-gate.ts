import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'Fajanet City Gate',
  illustration: '/assets/locations/fajanet-city-gate-illustration.webp',
  icon: 'gi/GiGate',
  type: 'landmark',
  parent: refs.locations.fajanet,
  at: [952, 175],
  notes: [['The guarded entrance to ', refs.locations.fajanet, '.']],
})
