import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'Ethium',
  illustration: '/assets/locations/ethium-illustration.webp',
  publicMapLandmark: true,
  icon: 'fa/FaMap',
  type: 'continent',
  parent: refs.locations.world,
  at: [2450, 1314],
  map: { url: '/assets/maps/ethium.jpg', width: 3072, height: 2048 },
  notes: [['The continent where the party began its adventures.']],
})
