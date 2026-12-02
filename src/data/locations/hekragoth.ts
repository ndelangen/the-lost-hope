import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'Hekragoth',
  illustration: '/assets/locations/hekragoth-illustration.webp',
  publicMapLandmark: true,
  icon: 'gi/GiDrakkar',
  type: 'region',
  parent: refs.locations.hekra,
  at: [1168, 968],
  map: { url: '/assets/maps/hekragoth.jpg', width: 3072, height: 2048 },
  notes: [['A realm ruled by one of the twelve marshals.']],
  background: [['Naming: Norse and Icelandic sounds.']],
})
