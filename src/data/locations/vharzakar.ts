import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'Vharzakar',
  illustration: '/assets/locations/vharzakar-illustration.webp',
  publicMapLandmark: true,
  icon: 'gi/GiCamel',
  type: 'region',
  parent: refs.locations.vharza,
  at: [424, 892],
  map: { url: '/assets/maps/vharzakar.jpg', width: 3072, height: 2048 },
  notes: [['A realm ruled by one of the twelve marshals.']],
  background: [['Naming: Persian sounds.']],
})
