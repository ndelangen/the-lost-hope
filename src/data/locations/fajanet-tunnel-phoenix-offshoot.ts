import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'Fajanet Tunnel Phoenix Offshoot',
  illustration: '/assets/locations/fajanet-tunnel-phoenix-offshoot-illustration.webp',
  icon: 'gi/GiStalactites',
  type: 'dungeon',
  parent: refs.locations.fajanet_tunnels,
  at: [740, 640],
  notes: [['A side passage in the ', refs.locations.fajanet_tunnels, '.']],
})
