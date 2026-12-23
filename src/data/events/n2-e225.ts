import { refs } from '#/data/generated/refs.ts'
import { create as createEvent } from '#/definitions/event.ts'

export default createEvent({
  name: 'Collins calls Devan to the helm',
  day: 24,
  location: refs.locations.ride_the_lightning_main_deck,
  mark: { type: 'avatar', of: refs.pcs.devan },
  notes: [
    [
      refs.npcs.sergeant_collins,
      ', the commander who taught ',
      refs.pcs.devan,
      ' to fight, met him outside the engine room, called him a coward and challenged him to face him at the helm in front of everyone. At the bridge, he accused his former pupil of leaving their squad to die at ',
      refs.locations.fairhaven,
      '.',
    ],
  ],
  illustrations: ['/assets/scenes/collins-s-challenge.webp'],
})
