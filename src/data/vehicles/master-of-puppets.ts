import { refs } from '#/data/generated/refs.ts'
import { create as createVehicle } from '#/definitions/vehicle.ts'

export default createVehicle({
  name: 'Master of Puppets',
  icon: 'gi/GiPuppet',
  owner: refs.organizations.tempest_family,
  class: 'battle-cruiser',
  travels: ['air'],
  size: { length: 80, beam: 22, height: 12, decks: 4 },
  armament: [
    { count: 40, weapon: 'cannon', deck: refs.locations.master_of_puppets_gun_deck },
    {
      count: 6,
      weapon: 'heavy gun',
      mount: 'main deck, in round side mounts, three a side',
    },
  ],
  notes: [['The flagship of ', refs.npcs.onana_tempest, '.']],
})
