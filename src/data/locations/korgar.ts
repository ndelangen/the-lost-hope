import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'Korgar',
  publicMapLandmark: true,
  icon: 'gi/GiBlacksmith',
  type: 'region',
  parent: refs.locations.korga,
  at: [1269, 533],
  map: { url: '/assets/maps/korgar.jpg', width: 1536, height: 1024 },
  notes: [['A realm ruled by one of the twelve marshals.']],
  background: [['Naming: Turkic steppe; the dwarven war-forges sounds.']],
})
