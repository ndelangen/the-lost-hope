import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'Ehoz',
  publicMapLandmark: true,
  icon: 'gi/GiKnightBanner',
  type: 'region',
  parent: refs.locations.korga,
  at: [1141, 208],
  map: { url: '/assets/maps/ehoz.jpg', width: 1536, height: 1024 },
  notes: [['A realm ruled by one of the twelve marshals.']],
  background: [['Naming: Basque sounds.']],
})
