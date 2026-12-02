import { refs } from '#/data/generated/refs.ts'
import { create as createVehicle } from '#/definitions/vehicle.ts'

export default createVehicle({
  name: 'The Patient Heron',
  icon: 'lucide/ShipCargo',
  class: 'sailing-ship',
  travels: ['sea'],
  captain: refs.npcs.the_merchant_skipper,
  owner: null,
  notes: [['A trading ship.']],
})
