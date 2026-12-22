import { refs } from '#/data/generated/refs.ts'
import { create as createEvent } from '#/definitions/event.ts'

export default createEvent({
  name: 'Hand Breakers meet the party aboard Ride the Lightning',
  day: 24,
  location: refs.locations.ride_the_lightning_main_deck,
  mark: { type: 'icon', name: 'gi/GiBrokenShield' },
  notes: [
    [
      'Aboard ',
      refs.vehicles.ride_the_lightning,
      ', ',
      refs.pcs.devan,
      ', ',
      refs.pcs.auren,
      ', ',
      refs.pcs.cassian_veyl,
      ', and ',
      refs.pcs.swift_starblade,
      ' fought through the barracks and the next room toward the bridge, facing ',
      refs.npcs.hand_breaker,
      's and ',
      refs.npcs.cloaked_snatcher,
      's. They passed tied-up figures they took for dead. One Snatcher escaped alone in a pod.',
    ],
    [
      refs.pcs.swift_starblade,
      ' opened the crystal-room door with Mage Hand. He briefly lost contact with his parrot, ',
      refs.beasts.captain_squawk,
      ', when it flew inside. The connection returned when the parrot came back, and the door later slid shut on its own.',
    ],
    [
      refs.pcs.auren,
      ' questioned the last Breaker, who said there were two or three enemies on the bridge. He then killed the Breaker and took four shields. The party stopped without opening the bridge.',
    ],
  ],
  illustrations: [
    '/assets/scenes/ride-the-lightning-barracks-fight.webp',
    '/assets/scenes/swift-opens-the-crystal-room-door.webp',
    '/assets/scenes/auren-questions-the-last-hand-breaker.webp',
  ],
  background: [
    [
      'The Breaker’s count was a hint that ',
      refs.npcs.silas_wren,
      ' was a projection and that ',
      refs.npcs.durgan_ashfang,
      ' could still be persuaded to switch sides at the bridge.',
    ],
  ],
})
