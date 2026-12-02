import { refs } from '#/data/generated/refs.ts'
import { create as createVehicle } from '#/definitions/vehicle.ts'

export default createVehicle({
  name: 'The Flying Whale',
  avatar: '/assets/vehicles/the-flying-whale.webp',
  icon: 'gi/GiCargoShip',
  class: 'flying-warship',
  travels: ['air'],
  size: { length: 200, beam: 50, decks: 6 },
  capacity: { people: 1000, packed: 2000 },
  captain: refs.npcs.sylvia,
  owner: null,
  notes: [
    [
      'It flies by magic from a glowing crystal flight core in its hold, without masts or sails. Besides passengers it carries animals in its stables, cargo, and guns for war.',
    ],
  ],
})
