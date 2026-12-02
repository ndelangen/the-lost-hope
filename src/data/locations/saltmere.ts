import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'Saltmere',
  illustration: '/assets/locations/saltmere-illustration.webp',
  type: 'settlement',
  size: 'city',
  parent: refs.locations.ehoz,
  at: [1178, 348],
  notes: [['A port city near the waters ', refs.npcs.captain_blackthorn, ' sailed.']],
})
