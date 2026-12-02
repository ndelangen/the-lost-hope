import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'SCAM Yard Cart Gate',
  illustration: '/assets/locations/scam-yard-cart-gate-illustration.webp',
  icon: 'gi/GiGate',
  type: 'landmark',
  parent: refs.locations.scam_yard,
  at: [1250, 535],
  notes: [
    [
      'A wide double gate in the east fence, where salvage carts come in off the track from the battlefield.',
    ],
  ],
})
