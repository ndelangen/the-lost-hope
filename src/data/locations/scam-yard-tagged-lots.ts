import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'SCAM Yard Tagged Lots',
  illustration: '/assets/locations/scam-yard-tagged-lots-illustration.webp',
  icon: 'gi/GiWoodenCrate',
  type: 'landmark',
  parent: refs.locations.scam_yard,
  at: [900, 790],
  notes: [
    ['Roped-off pens of smaller salvage awaiting a ruling, each lot tagged with its claimants.'],
  ],
})
