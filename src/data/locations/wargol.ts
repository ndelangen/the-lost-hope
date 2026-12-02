import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'Wargol',
  illustration: '/assets/locations/wargol-illustration.webp',
  publicMapLandmark: true,
  icon: 'gi/GiVerticalBanner',
  type: 'region',
  parent: refs.locations.vharza,
  at: [1066, 1620],
  map: { url: '/assets/maps/wargol.jpg', width: 3072, height: 2048 },
  notes: [['Neutral highlands. No marshal holds them.']],
  background: [['Naming: Himalayan and Tibetan highland sounds.']],
})
