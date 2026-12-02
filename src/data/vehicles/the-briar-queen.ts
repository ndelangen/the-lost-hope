import { refs } from '#/data/generated/refs.ts'
import { create as createVehicle } from '#/definitions/vehicle.ts'

export default createVehicle({
  name: 'The Briar Queen',
  icon: 'gi/GiPirateFlag',
  class: 'sailing-ship',
  travels: ['sea'],
  captain: refs.npcs.captain_blackthorn,
  owner: refs.npcs.captain_blackthorn,
  notes: [['A pirate ship.']],
})
