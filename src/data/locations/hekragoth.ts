import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'Hekragoth',
  publicMapLandmark: true,
  icon: 'gi/GiDrakkar',
  type: 'region',
  parent: refs.locations.hekra,
  at: [584, 484],
  map: { url: '/assets/maps/hekragoth.jpg', width: 1536, height: 1024 },
  notes: [['A realm ruled by one of the twelve marshals.']],
  background: [['Naming: Norse and Icelandic sounds.']],
})
