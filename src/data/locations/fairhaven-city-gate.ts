import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'Fairhaven City Gate',
  illustration: '/assets/locations/fairhaven-city-gate-illustration.webp',
  icon: 'gi/GiOpenGate',
  type: 'landmark',
  parent: refs.locations.fairhaven,
  at: [2170, 920],
  notes: [['The guarded entrance to ', refs.locations.fairhaven, '.']],
})
