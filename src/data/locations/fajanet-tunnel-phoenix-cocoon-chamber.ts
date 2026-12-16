import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'Fajanet Tunnel Phoenix Cocoon Chamber',
  illustration: '/assets/locations/fajanet-tunnel-phoenix-cocoon-chamber-illustration.webp',
  icon: 'gi/GiAlienEgg',
  type: 'dungeon',
  parent: refs.locations.fajanet_tunnels,
  at: [1190, 640],
  notes: [['A deeper chamber in the ', refs.locations.fajanet_tunnels, '.']],
})
