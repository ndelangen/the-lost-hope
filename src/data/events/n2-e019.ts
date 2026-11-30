import { refs } from '#/data/generated/refs.ts'
import { create as createEvent } from '#/definitions/event.ts'

export default createEvent({
  name: 'Return to the guildhall with 2 of 3 animals',
  day: 2,
  location: refs.locations.fajanet_guildhall,
  illustrations: ['/assets/scenes/return-to-the-guildhall-with-2-of-3-animals.webp'],
  mark: { type: 'icon', name: 'gi/GiRank2' },
  notes: [
    [
      'The party did not have time for the 3rd animal of the quest. They returned to the ',
      refs.locations.fajanet_guildhall,
      ' with 2 of 3 in hand.',
    ],
    ['The quest remains open — third animal still missing.'],
    ['Party: ', refs.pcs.jim, ', ', refs.pcs.william_greenhove, ', ', refs.pcs.revin_grumblefist],
  ],
})
