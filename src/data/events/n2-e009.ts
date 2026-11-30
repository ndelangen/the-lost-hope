import { refs } from '#/data/generated/refs.ts'
import { create as createEvent } from '#/definitions/event.ts'

export default createEvent({
  name: 'Day 2 — city looks normal',
  day: 2,
  location: refs.locations.fajanet,
  illustrations: ['/assets/scenes/day-2-city-looks-normal.webp'],
  mark: { type: 'icon', name: 'gi/GiSunrise' },
  notes: [
    [
      'The next morning, the city was completely normal. No tentacles, no laughter, no zombies. Just a working morning.',
    ],
    ['No follow-up action taken by the party.'],
    ['Party: ', refs.pcs.jim, ', ', refs.pcs.william_greenhove, ', ', refs.pcs.revin_grumblefist],
  ],
})
