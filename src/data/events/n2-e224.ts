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
      ' entered the engine room first. To those outside, he moved faster as he neared the blue propulsion crystal. Inside, the sound of the battle slowed. ',
      refs.pcs.swift_starblade,
      ' hung back, so ',
      refs.pcs.devan,
      ' threw him a tower shield and then hauled him in with a chain.',
    ],
    [
      refs.pcs.auren,
      ' found metallic flecks and a dark energy in the crystal, and suspected the infusion was distorting time. The party barred every door but the one they had come through and took a long rest in there, while hardly any time passed outside. ',
      refs.pcs.auren,
      ' used up his four captured shields to heal.',
    ],
    [
      refs.pcs.cassian_veyl,
      ' read the operating instructions and turned the power down to its lowest setting. The cruiser came to a standstill, and time in the room fell back into step with the deck outside.',
    ],
  ],
  illustrations: ['/assets/scenes/time-runs-faster-in-the-cruiser-s-crystal-room.webp'],
})
