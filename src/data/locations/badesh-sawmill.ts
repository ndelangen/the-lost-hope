import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'Badesh Sawmill',
  illustration: '/assets/locations/badesh-sawmill-illustration.webp',
  icon: 'gi/GiCircularSawblade',
  type: 'building',
  parent: refs.locations.badesh,
  at: [2340, 800],
  notes: [
    [
      'The water-powered sawmill of ',
      refs.locations.badesh,
      ': a log dam closes the mill pond below the waterfall and spills onto one big overshot wheel. Below it a straight log channel carries logs to the cove.',
    ],
  ],
})
