import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'SCAM Yard Claim Floor',
  illustration: '/assets/locations/scam-yard-claim-floor-illustration.webp',
  icon: 'gi/GiCrystalCluster',
  type: 'landmark',
  parent: refs.locations.scam_yard,
  at: [748, 525],
  notes: [
    [
      'The open mud in the middle of the yard, rutted by carts, where disputed finds are set out and claims are argued in front of everyone.',
    ],
  ],
})
