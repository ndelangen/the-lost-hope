import { refs } from '#/data/generated/refs.ts'
import { create as createVehicle } from '#/definitions/vehicle.ts'

export default createVehicle({
  name: 'Fairhaven Evacuation Ship',
  icon: 'lucide/Ship',
  avatar: '/assets/vehicles/fairhaven-evacuation-ship.webp',
  class: 'sailing-ship',
  travels: ['sea'],
  owner: null,
  notes: [['An otherwise unnamed civilian transport vessel from ', refs.locations.fairhaven, '.']],
})
