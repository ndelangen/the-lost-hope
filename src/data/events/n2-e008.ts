import { refs } from '#/data/generated/refs.ts'
import { create as createEvent } from '#/definitions/event.ts'

export default createEvent({
  name: "Children's laughter outside",
  day: 1,
  location: refs.locations.the_nest,
  illustrations: ['/assets/scenes/children-s-laughter-outside.webp'],
  mark: { type: 'icon', name: 'gi/GiImpLaugh' },
  notes: [
    ["The party heard children's laughter outside. Evil."],
    [
      'After saving ',
      refs.pcs.revin_grumblefist,
      ' from the tentacles, the party closed the window. The laughter followed.',
    ],
    ['The PCs went back to their rooms to sleep.'],
    ['Party: ', refs.pcs.jim, ', ', refs.pcs.william_greenhove, ', ', refs.pcs.revin_grumblefist],
  ],
})
