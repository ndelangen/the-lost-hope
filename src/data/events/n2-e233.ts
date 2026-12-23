import { refs } from '#/data/generated/refs.ts'
import { create as createEvent } from '#/definitions/event.ts'

export default createEvent({
  name: 'Little Purple lifts off as the purge begins',
  day: 24,
  location: refs.locations.little_purple_decks,
  mark: { type: 'icon', name: 'gi/GiSailboat' },
  notes: [
    [
      'On the way back to ',
      refs.vehicles.little_purple,
      ', the party saw ',
      refs.npcs.tempest_soldier,
      's going door to door, questioning residents and killing some of them. ',
      refs.pcs.cassian_veyl,
      ' objected and went aboard ahead of the others. ',
      refs.pcs.devan,
      ' started consecrating his cabin, and ',
      refs.pcs.auren,
      ' took off to get them away from the purge.',
    ],
  ],
  illustrations: ['/assets/scenes/little-purple-lifts-off-as-the-purge-begins.webp'],
})
