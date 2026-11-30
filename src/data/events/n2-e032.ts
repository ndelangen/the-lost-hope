import { refs } from '#/data/generated/refs.ts'
import { create as createEvent } from '#/definitions/event.ts'

export default createEvent({
  name: 'Puzzle room with 5 elements chasing each other',
  day: 9,
  location: refs.locations.puzzle_room,
  illustrations: ['/assets/scenes/puzzle-room-with-5-elements-chasing-each-other.webp'],
  mark: { type: 'icon', name: 'gi/GiPuzzle' },
  notes: [
    [
      'The party reached a puzzle room with 5 elements chasing each other. The party solved the puzzle.',
    ],
    [
      'Party: ',
      refs.pcs.jim,
      ', ',
      refs.pcs.william_greenhove,
      ', ',
      refs.pcs.revin_grumblefist,
      ', ',
      refs.pcs.devan,
      ', ',
      refs.pcs.swift_starblade,
    ],
  ],
})
