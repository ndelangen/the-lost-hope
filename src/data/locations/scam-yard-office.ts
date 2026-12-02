import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'SCAM Yard Office',
  illustration: '/assets/locations/scam-yard-office-illustration.webp',
  icon: 'gi/GiDesk',
  type: 'building',
  parent: refs.locations.scam_yard,
  at: [860, 250],
  notes: [
    [
      'A tin-roofed shack against the north fence. Its plank porch holds the counter where the claim ledger lies open, lit by two lanterns.',
    ],
  ],
})
