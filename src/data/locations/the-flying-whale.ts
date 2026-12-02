import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'Aboard the Flying Whale',
  aboard: refs.vehicles.the_flying_whale,
  icon: 'gi/GiCargoShip',
  illustration: '/assets/locations/sylvias-flying-bazaar-illustration.webp',
  type: 'route',
  parent: refs.locations.world,
  map: { url: '/assets/maps/the-flying-whale.jpg', width: 3072, height: 2048 },
  notes: [
    [
      'The open upper deck is a crowded bazaar containing ',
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
  ],
})
