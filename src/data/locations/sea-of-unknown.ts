import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'Sea of Unknown',
  illustration: '/assets/locations/sea-of-unknown-illustration.webp',
  publicMapLandmark: true,
  icon: 'gi/GiWaves',
  type: 'region',
  parent: refs.locations.world,
  at: [1382, 1065],
  notes: [
    ['A sea separating ', refs.locations.verdant_haven, ' from ', refs.locations.fairhaven, '.'],
  ],
})
