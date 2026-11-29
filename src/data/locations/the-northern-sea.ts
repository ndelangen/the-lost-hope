import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'The Northern Sea',
  publicMapLandmark: true,
  icon: 'gi/GiWaveCrest',
  type: 'region',
  parent: refs.locations.world,
  at: [1536, 246],
  notes: [['The open ocean of the north.']],
})
