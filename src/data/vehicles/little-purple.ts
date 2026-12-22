import { refs } from '#/data/generated/refs.ts'
import { create as createVehicle } from '#/definitions/vehicle.ts'

export default createVehicle({
  name: 'Little Purple',
  avatar: '/assets/vehicles/little-purple.webp',
  icon: 'gi/GiShipBow',
  class: 'airship',
  travels: ['air', 'sea'],
  size: { length: 34, beam: 9, decks: 2 },
  armament: [
    { count: 4, weapon: 'cannon' },
    { count: 1, weapon: 'boarding cannon', mount: 'bow' },
  ],
  owner: refs.organizations.beasts_and_dwarf,
  notes: [
    [
      'A commissioned airship intended for a small crew, with eight rooms, a kitchen and cargo space. Its agreed design uses a rechargeable magical crystal and a retractable four-metre mast.',
    ],
  ],
})
