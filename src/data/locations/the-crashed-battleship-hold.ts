import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'The Crashed Battleship Hold',
  illustration: '/assets/locations/the-crashed-battleship-hold-illustration.webp',
  icon: 'gi/GiBarrel',
  type: 'dungeon',
  parent: refs.locations.the_crashed_battleship,
  // Under the rotten planks of the top deck, which give way into it.
  at: [850, 430],
  map: { url: '/assets/maps/the-crashed-battleship-hold.jpg', width: 1536, height: 1024 },
  notes: [
    [
      'The hold of ',
      refs.locations.the_crashed_battleship,
      ', wholly underground and pitch dark, open to the height of two decks where the gun deck above it fell in. Crates, kegs and cannonballs at the forward end, against the crushed bow. Sand has spilled in through a shell hole in the hull. The hatch ladder is buried in rubble.',
    ],
  ],
})
