import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'The Crashed Battleship Captain’s Cabin',
  illustration: '/assets/locations/the-crashed-battleship-captain-s-cabin-illustration.webp',
  icon: 'gi/GiTreasureMap',
  type: 'dungeon',
  parent: refs.locations.the_crashed_battleship_hold,
  at: [1290, 500],
  notes: [
    [
      'The cabin at the stern end of ',
      refs.locations.the_crashed_battleship_hold,
      ', behind a bulkhead whose door hangs open: a chart table, an iron-banded strongbox, a bunk and a bookshelf. Its tall stern windows are black with the earth pressed against them.',
    ],
  ],
})
