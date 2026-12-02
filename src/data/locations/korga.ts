import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'Korga',
  illustration: '/assets/locations/korga-illustration.webp',
  publicMapLandmark: true,
  icon: 'gi/GiBellows',
  type: 'continent',
  parent: refs.locations.world,
  at: [2738, 734],
  map: { url: '/assets/maps/korga.jpg', width: 3072, height: 2048 },
  notes: [['The north-eastern continent.']],
})
