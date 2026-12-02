import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'Khardüm',
  illustration: '/assets/locations/khardum-illustration.webp',
  publicMapLandmark: true,
  icon: 'gi/GiCrossedAxes',
  type: 'region',
  parent: refs.locations.vharza,
  at: [958, 722],
  map: { url: '/assets/maps/khardum.jpg', width: 3072, height: 2048 },
  notes: [['A realm ruled by one of the twelve marshals.']],
  background: [['Naming: Georgian and Caucasian sounds.']],
})
