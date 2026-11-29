import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'Ethium',
  icon: 'fa/FaMap',
  type: 'realm',
  parent: refs.locations.world,
  at: [1843, 1188],
  map: { url: '/assets/maps/ethium.jpg', width: 3072, height: 2048 },
  notes: [['The continent where the party began its adventures.']],
})
