import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'Korgar',
  illustration: '/assets/locations/korgar-illustration.webp',
  publicMapLandmark: true,
  icon: 'gi/GiBlacksmith',
  type: 'region',
  parent: refs.locations.korga,
  at: [2538, 1066],
  map: { url: '/assets/maps/korgar.jpg', width: 3072, height: 2048 },
  notes: [['A realm ruled by one of the twelve marshals.']],
  background: [['Naming: Turkic steppe; the dwarven war-forges sounds.']],
})
