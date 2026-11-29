import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'Saltmere',
  type: 'settlement',
  parent: refs.locations.ehoz,
  at: [589, 174],
  notes: [['A port city near the waters ', refs.npcs.captain_blackthorn, ' sailed.']],
})
