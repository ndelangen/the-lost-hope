import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'The Flying Whale',
  icon: 'gi/GiCargoShip',
  illustration: '/assets/locations/sylvias-flying-bazaar-illustration.webp',
  type: 'route',
  parent: refs.locations.world,
  map: { url: '/assets/maps/the-flying-whale.jpg', width: 3072, height: 2048 },
  notes: [
    [
      'A flying warship captained by ',
      refs.npcs.sylvia,
      ', about 200 metres long and 50 metres wide, with six decks. It flies by magic from a glowing crystal flight core in its hold, without masts or sails. Its open upper deck is a crowded bazaar containing ',
      refs.locations.bob_s_stall,
      ' and the ',
      refs.locations.flying_bazaar_crafting_area,
      ' at the bow, with ',
      refs.locations.sylvia_s_quarters,
      ' and the bridge in the stern castle. Below it lie a deck with the ',
      refs.locations.flying_bazaar_kitchen,
      ', bars and the ',
      refs.locations.gambling_deck,
      ', a deck of first-class cabins, the gun deck where the crew sleeps in hammocks between the cannons, a deck of passenger bunks and the ',
      refs.locations.lower_stables,
      ', and the hold with cargo, the powder magazine and the flight core.',
    ],
    [
      'Its map is a cutaway: the near side of the ship is cut open in steps, deepest at the stern, to show the decks inside.',
    ],
    [
      'It sleeps about 1,000 people comfortably, crew included, and about 2,000 when packed. Besides passengers it carries animals in its stables, cargo, and guns for war.',
    ],
  ],
})
