import { refs } from '#/data/generated/refs.ts'
import { create as createEvent } from '#/definitions/event.ts'

export default createEvent({
  name: 'Time runs faster in the cruiser’s crystal room',
  day: 24,
  location: refs.locations.ride_the_lightning_main_deck,
  mark: { type: 'icon', name: 'gi/GiShipWheel' },
  notes: [
    [
      refs.pcs.devan,
      ' entered the engine room first. To those outside, he moved faster as he neared the blue propulsion crystal. Inside, the sound of the battle slowed. The party used the extra time to regroup and examine the machinery.',
    ],
    [
      refs.pcs.cassian_veyl,
      ' read the operating instructions and ',
      refs.pcs.auren,
      ' found metallic flecks and a dark energy in the crystal. He suspected the infusion was distorting time. The party lowered the power to its lowest setting, bringing the cruiser to a standstill and time in the room back into step with the deck outside.',
    ],
  ],
  illustrations: ['/assets/scenes/time-runs-faster-in-the-cruiser-s-crystal-room.webp'],
})
