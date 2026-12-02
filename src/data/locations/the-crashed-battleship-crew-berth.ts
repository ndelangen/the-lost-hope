import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'The Crashed Battleship Crew Berth',
  illustration: '/assets/locations/the-crashed-battleship-crew-berth-illustration.webp',
  icon: 'gi/GiCrossedBones',
  type: 'dungeon',
  parent: refs.locations.the_crashed_battleship_hold,
  at: [720, 480],
  notes: [
    [
      'The middle of ',
      refs.locations.the_crashed_battleship_hold,
      ', right under the rotten planks of the top deck: rows of torn hammocks, gnawed bones on the floor.',
    ],
  ],
})
