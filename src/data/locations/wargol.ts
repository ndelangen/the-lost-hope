import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'Wargol',
  publicMapLandmark: true,
  icon: 'gi/GiVerticalBanner',
  type: 'region',
  parent: refs.locations.vharza,
  at: [533, 810],
  map: { url: '/assets/maps/wargol.jpg', width: 1536, height: 1024 },
  notes: [['A realm ruled by one of the twelve marshals.']],
  background: [['Naming: Himalayan and Tibetan highland sounds.']],
})
