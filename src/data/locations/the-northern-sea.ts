import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'The Northern Sea',
  illustration: '/assets/locations/the-northern-sea-illustration.webp',
  publicMapLandmark: true,
  icon: 'gi/GiWaveCrest',
  type: 'region',
  parent: refs.locations.world,
  map: { url: '/assets/maps/the-northern-sea.jpg', width: 3072, height: 2048 },
  at: [1536, 246],
  notes: [['The open ocean of the north.']],
})
