import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'The Southern Ocean',
  illustration: '/assets/locations/the-southern-ocean-illustration.webp',
  publicMapLandmark: true,
  icon: 'lucide/WavesArrowDown',
  type: 'region',
  parent: refs.locations.world,
  map: { url: '/assets/maps/the-southern-ocean.jpg', width: 3072, height: 2048 },
  at: [1905, 1884],
  notes: [['The ocean along the south of the world.']],
})
