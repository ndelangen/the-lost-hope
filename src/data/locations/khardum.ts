import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'Khardüm',
  publicMapLandmark: true,
  icon: 'gi/GiCrossedAxes',
  type: 'region',
  parent: refs.locations.vharza,
  at: [479, 361],
  map: { url: '/assets/maps/khardum.jpg', width: 1536, height: 1024 },
  notes: [['A realm ruled by one of the twelve marshals.']],
  background: [['Naming: Georgian and Caucasian sounds.']],
})
