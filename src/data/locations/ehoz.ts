import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'Ehoz',
  illustration: '/assets/locations/ehoz-illustration.webp',
  publicMapLandmark: true,
  icon: 'gi/GiKnightBanner',
  type: 'region',
  parent: refs.locations.korga,
  at: [2282, 416],
  map: { url: '/assets/maps/ehoz.jpg', width: 3072, height: 2048 },
  notes: [['A realm ruled by one of the twelve marshals.']],
  background: [['Naming: Basque sounds.']],
})
