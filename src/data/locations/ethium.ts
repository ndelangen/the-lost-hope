import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'Ethium',
  publicMapLandmark: true,
  icon: 'fa/FaMap',
  type: 'continent',
  parent: refs.locations.world,
  at: [2450, 1314],
  map: { url: '/assets/maps/ethium.jpg', width: 1536, height: 1024 },
  notes: [['The continent where the party began its adventures.']],
})
