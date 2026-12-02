import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'Snowy Mountains',
  illustration: '/assets/locations/snowy-mountains-illustration.webp',
  icon: 'lucide/MountainSnow',
  type: 'wilderness',
  parent: refs.locations.drakemoor,
  at: [1934, 402],
  notes: [
    [
      'A mountain range on the route from ',
      refs.locations.verdant_haven,
      ' toward ',
      refs.locations.shadowpeak,
      '.',
    ],
  ],
})
