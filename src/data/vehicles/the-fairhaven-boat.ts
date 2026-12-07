import { refs } from '#/data/generated/refs.ts'
import { create as createVehicle } from '#/definitions/vehicle.ts'

export default createVehicle({
  name: 'The Fairhaven boat',
  icon: 'gi/GiSailboat',
  avatar: '/assets/vehicles/the-fairhaven-boat.webp',
  class: 'boat',
  travels: ['sea'],
  owner: null,
  notes: [['It runs between ', refs.locations.badesh, ' and ', refs.locations.fairhaven, '.']],
})
