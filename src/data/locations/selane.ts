import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'Selane',
  publicMapLandmark: true,
  icon: 'gi/GiAncientColumns',
  type: 'region',
  parent: refs.locations.ethium,
  at: [1978, 764],
  map: { url: '/assets/maps/selane.jpg', width: 1536, height: 1024 },
  notes: [['A realm ruled by one of the twelve marshals.']],
  background: [['Naming: Sicilian and Mediterranean sounds.']],
})
