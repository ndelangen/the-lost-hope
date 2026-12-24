import { refs } from '#/data/generated/refs.ts'
import { create as createEvent } from '#/definitions/event.ts'

export default createEvent({
  name: 'Collins calls Devan to the helm',
  day: 24,
  location: refs.locations.ride_the_lightning_main_deck,
  mark: { type: 'avatar', of: refs.pcs.devan },
  notes: [
    [
      refs.pcs.swift_starblade,
      ' sent ',
      refs.beasts.captain_squawk,
      ' through the doorway to scout. The parrot saw the bridge before ',
      refs.npcs.sergeant_collins,
      ' cut it down.',
    ],
    [
      refs.npcs.sergeant_collins,
      ', the commander who taught ',
      refs.pcs.devan,
      ' to fight, met him outside the engine room, called him a coward and challenged him to face him at the helm in front of everyone. At the bridge, he accused his former pupil of leaving their squad to die at ',
      refs.locations.fairhaven,
      '.',
    ],
    [
      refs.pcs.devan,
      ' answered that it had been a tactical retreat, and that it was ',
      refs.npcs.sergeant_collins,
      ' who got men killed by always charging in. He challenged him for the command.',
    ],
  ],
  illustrations: ['/assets/scenes/collins-s-challenge.webp'],
})
