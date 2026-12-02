import { refs } from '#/data/generated/refs.ts'
import { create as createVehicle } from '#/definitions/vehicle.ts'

export default createVehicle({
  name: 'Steambreather',
  icon: 'gi/GiSteamBlast',
  owner: refs.organizations.tempest_family,
  class: 'battle-cruiser',
  travels: ['air'],
  status: 'destroyed',
})
