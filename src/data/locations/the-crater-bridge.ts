import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'The Crater Bridge',
  icon: 'gi/GiBridge',
  illustration: '/assets/locations/the-crater-bridge-illustration.webp',
  type: 'landmark',
  parent: refs.locations.drakemoor,
  at: [1773, 500],
  notes: [
    [
      'A wooden bridge on the forest road beyond ',
      refs.locations.shadowpeak,
      ', spanning a crater with a drop of at least five hundred feet.',
    ],
  ],
})
