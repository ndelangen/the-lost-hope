import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'Aetherion',
  illustration: '/assets/locations/aetherion-illustration.webp',
  publicMapLandmark: true,
  icon: 'gi/GiGreekTemple',
  type: 'region',
  parent: refs.locations.ethium,
  at: [708, 1140],
  map: { url: '/assets/maps/aetherion.jpg', width: 3072, height: 2048 },
  notes: [['A realm ruled by one of the twelve marshals.']],
  background: [['Naming: Greek sounds.']],
})
