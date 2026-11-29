import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'Vharzakar',
  publicMapLandmark: true,
  icon: 'gi/GiCamel',
  type: 'region',
  parent: refs.locations.vharza,
  at: [212, 446],
  map: { url: '/assets/maps/vharzakar.jpg', width: 1536, height: 1024 },
  notes: [['A realm ruled by one of the twelve marshals.']],
  background: [['Naming: Persian sounds.']],
})
