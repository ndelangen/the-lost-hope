import { refs } from '#/data/generated/refs.ts'
import { create as createVehicle } from '#/definitions/vehicle.ts'

export default createVehicle({
  name: 'Butterflies and Hurricanes',
  icon: 'gi/GiTornado',
  owner: refs.organizations.tempest_family,
  class: 'battle-cruiser',
  travels: ['air'],
  status: 'destroyed',
})
