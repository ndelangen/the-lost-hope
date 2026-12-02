import { create as createVehicle } from '#/definitions/vehicle.ts'

export default createVehicle({
  name: 'Celesta',
  icon: 'gi/GiCaravel',
  class: 'sailing-ship',
  travels: ['sea'],
  owner: null,
})
