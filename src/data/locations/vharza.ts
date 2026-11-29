import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'Vharza',
  publicMapLandmark: true,
  icon: 'gi/GiBrokenRibbon',
  type: 'continent',
  parent: refs.locations.world,
  at: [398, 1162],
  map: { url: '/assets/maps/vharza.jpg', width: 1536, height: 1024 },
  notes: [['The western continent.']],
})
