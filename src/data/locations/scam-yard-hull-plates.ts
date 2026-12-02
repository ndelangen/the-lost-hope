import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'SCAM Yard Hull Plates',
  illustration: '/assets/locations/scam-yard-hull-plates-illustration.webp',
  icon: 'gi/GiWreckingBall',
  type: 'landmark',
  parent: refs.locations.scam_yard,
  at: [385, 765],
  notes: [['Bent, holed hull plates from wrecked sky-ships, piled in the south-west corner.']],
})
