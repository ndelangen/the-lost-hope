import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'Silencio',
  publicMapLandmark: true,
  icon: 'gi/GiColumnVase',
  type: 'region',
  parent: refs.locations.ethium,
  at: [2512, 1384],
  map: { url: '/assets/maps/silencio.jpg', width: 1536, height: 1024 },
  notes: [['A realm ruled by one of the twelve marshals.']],
  background: [['Naming: Iberian sounds.']],
})
