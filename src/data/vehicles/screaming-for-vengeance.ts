import { refs } from '#/data/generated/refs.ts'
import { create as createVehicle } from '#/definitions/vehicle.ts'

export default createVehicle({
  name: 'Screaming for Vengeance',
  icon: 'gi/GiScreaming',
  owner: refs.organizations.tempest_family,
  class: 'battle-cruiser',
  travels: ['air'],
  status: 'under-construction',
  notes: [['Kept in the ', refs.locations.tempest_secret_shipyard, '.']],
})
