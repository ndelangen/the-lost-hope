import { refs } from '#/data/generated/refs.ts'
import { create as createEvent } from '#/definitions/event.ts'

export default createEvent({
  name: 'Hand Breakers meet the party aboard Ride the Lightning',
  day: 24,
  location: refs.locations.ride_the_lightning_main_deck,
  mark: { type: 'icon', name: 'gi/GiBrokenShield' },
  notes: [
    [
      'Past the bow of ',
      refs.vehicles.ride_the_lightning,
      ', the party ran into ',
      refs.npcs.hand_breaker,
      's: heavies in riveted iron masks with chain flails and door-sized shields, who went straight for the biggest fighter in the room.',
    ],
  ],
})
