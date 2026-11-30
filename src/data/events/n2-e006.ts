import { refs } from '#/data/generated/refs.ts'
import { create as createEvent } from '#/definitions/event.ts'

export default createEvent({
  name: 'Night falls; tavern closes up',
  day: 1,
  location: refs.locations.the_nest,
  illustrations: ['/assets/scenes/night-falls-tavern-closes-up.webp'],
  mark: { type: 'icon', name: 'gi/GiBarricade' },
  notes: [
    [
      'The party sat in the common room of ',
      refs.locations.the_nest,
      '. Night fell. ',
      refs.npcs.samantha,
      ' closed ',
      refs.locations.the_nest,
      ' and boarded it up.',
    ],
    [
      'Boarding up seemed routine. The party retired to their rooms before the strange sounds began later that night.',
    ],
    ['Party: ', refs.pcs.jim, ', ', refs.pcs.william_greenhove, ', ', refs.pcs.revin_grumblefist],
  ],
})
