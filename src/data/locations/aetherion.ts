import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'Aetherion',
  publicMapLandmark: true,
  icon: 'gi/GiGreekTemple',
  type: 'region',
  parent: refs.locations.ethium,
  at: [708, 1140],
  map: { url: '/assets/maps/aetherion.jpg', width: 1536, height: 1024 },
  notes: [['A realm ruled by one of the twelve marshals.']],
  background: [['Naming: Greek sounds.']],
})
