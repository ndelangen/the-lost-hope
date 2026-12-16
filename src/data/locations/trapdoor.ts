import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'The Trapdoor',
  illustration: '/assets/locations/trapdoor-illustration.webp',
  icon: 'gi/GiFloorHatch',
  type: 'building',
  parent: refs.locations.fajanet,
  at: [845, 768],
  notes: [['A trapdoor connected to the ', refs.locations.fajanet_tunnels, '.']],
  map: { url: '/assets/maps/trapdoor.jpg', width: 1536, height: 1024 },
})
