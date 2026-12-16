import { create as createVehicle } from '#/definitions/vehicle.ts'

export default createVehicle({
  name: 'Celesta',
  icon: 'gi/GiCaravel',
  avatar: '/assets/vehicles/celesta.webp',
  class: 'sailing-ship',
  travels: ['sea'],
  owner: null,
})
