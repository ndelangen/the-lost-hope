import { refs } from '#/data/generated/refs.ts'
import { create as createVehicle } from '#/definitions/vehicle.ts'

export default createVehicle({
  name: 'Master of Puppets',
  avatar: '/assets/vehicles/master-of-puppets.webp',
  icon: 'gi/GiPuppet',
  owner: refs.organizations.tempest_family,
  class: 'battle-cruiser',
  travels: ['air'],
  size: { length: 80, beam: 22, height: 12, decks: 4 },
  armament: [
    { count: 40, weapon: 'cannon', deck: refs.locations.master_of_puppets_gun_deck },
    {
      count: 1,
      weapon: 'man-cannon',
      mount: 'a boarding torpedo tube firing from a hatch in the bottom of the hull',
    },
  ],
  notes: [
    ['The flagship of ', refs.npcs.onana_tempest, '.'],
    ['Its masts hinge down and lie folded along the top deck in flight, with the sails furled.'],
  ],
})
