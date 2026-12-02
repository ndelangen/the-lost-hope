import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'Scrapwheel Mill Junk Dam',
  illustration: '/assets/locations/scrapwheel-mill-junk-dam-illustration.webp',
  icon: 'lucide/Dam',
  type: 'landmark',
  parent: refs.locations.scrapwheel_mill,
  at: [640, 535],
  notes: [
    [
      'A stinking dam of sludge, rags, barrels and scrap packed against the west side of the wheel, jamming it.',
    ],
  ],
})
