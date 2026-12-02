import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'The Rustmoor Midden',
  illustration: '/assets/locations/the-rustmoor-midden-illustration.webp',
  icon: 'fa/FaDumpsterFire',
  type: 'landmark',
  parent: refs.locations.scrapwheel_mill,
  at: [370, 790],
  notes: [
    [
      'A town rubbish tip of garbage, bones, rags and broken scrap on the west bank, downstream of the mill.',
    ],
  ],
})
