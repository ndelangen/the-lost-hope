import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'Verdant Haven',
  illustration: '/assets/locations/verdant-haven-illustration.webp',
  icon: 'gi/GiHidden',
  type: 'settlement',
  size: 'village',
  parent: refs.locations.drakemoor,
  at: [1970, 262],
  map: { url: '/assets/maps/verdant-haven.jpg', width: 1536, height: 1024 },
  notes: [
    [
      'A settlement reached from ',
      refs.locations.fairhaven,
      ' across the ',
      refs.locations.sea_of_unknown,
      '.',
    ],
    ['Hidden from maps by a magical protective ward.'],
  ],
  background: [
    [
      'Part of the old land of ',
      refs.npcs.light_13th_marshal,
      ' that the twelve marshals left as a buffer (see ',
      refs.locations.fairhaven,
      ').',
    ],
  ],
})
