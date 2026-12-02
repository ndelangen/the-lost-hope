import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'SCAM Yard Wheel Stack',
  illustration: '/assets/locations/scam-yard-wheel-stack-illustration.webp',
  icon: 'lucide/Cog',
  type: 'landmark',
  parent: refs.locations.scam_yard,
  at: [370, 235],
  notes: [
    [
      'A heap of huge riveted iron wheels, tagged and stacked against the north-west corner of the fence.',
    ],
  ],
})
