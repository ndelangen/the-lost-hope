import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'Vharza',
  illustration: '/assets/locations/vharza-illustration.webp',
  publicMapLandmark: true,
  icon: 'gi/GiBrokenRibbon',
  type: 'continent',
  parent: refs.locations.world,
  at: [398, 1162],
  map: { url: '/assets/maps/vharza.jpg', width: 3072, height: 2048 },
  notes: [['The western continent.']],
})
