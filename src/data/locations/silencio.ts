import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'Silencio',
  illustration: '/assets/locations/silencio-illustration.webp',
  publicMapLandmark: true,
  icon: 'gi/GiColumnVase',
  type: 'region',
  parent: refs.locations.ethium,
  at: [2512, 1384],
  map: { url: '/assets/maps/silencio.jpg', width: 3072, height: 2048 },
  notes: [['A realm ruled by one of the twelve marshals.']],
  background: [['Naming: Iberian sounds.']],
})
