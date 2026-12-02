import { refs } from '#/data/generated/refs.ts'
import { create as createVehicle } from '#/definitions/vehicle.ts'

export default createVehicle({
  name: 'Apocalypse Please',
  icon: 'gi/GiExplodingPlanet',
  owner: refs.organizations.tempest_family,
  class: 'battle-cruiser',
  travels: ['air'],
  status: 'destroyed',
  controlledBy: refs.organizations.the_eyeless_hand,
})
