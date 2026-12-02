import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'SCAM Yard Foot Gate',
  illustration: '/assets/locations/scam-yard-foot-gate-illustration.webp',
  icon: 'gi/GiWoodenDoor',
  type: 'landmark',
  parent: refs.locations.scam_yard,
  at: [222, 515],
  notes: [['A narrow gate in the west fence onto the town street.']],
})
