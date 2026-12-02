import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'Gambling Deck',
  illustration: '/assets/locations/gambling-deck-illustration.webp',
  icon: 'gi/GiPokerHand',
  type: 'district',
  parent: refs.locations.the_flying_whale,
  at: [2420, 1310],
  notes: [
    [
      'The casino area aboard ',
      refs.locations.the_flying_whale,
      ', containing numerous gaming tables and the table run by ',
      refs.npcs.the_fiddler,
      '.',
    ],
  ],
})
