import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'Fairhaven Gambling Den',
  illustration: '/assets/locations/fairhaven-gambling-den-illustration.webp',
  icon: 'fa/FaDice',
  type: 'building',
  parent: refs.locations.fairhaven,
  at: [1360, 830],
  notes: [['A gambling and drugs den in ', refs.locations.fairhaven, '.']],
})
