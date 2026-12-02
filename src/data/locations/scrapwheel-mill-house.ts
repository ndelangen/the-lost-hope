import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'Scrapwheel Mill House',
  illustration: '/assets/locations/scrapwheel-mill-house-illustration.webp',
  icon: 'gi/GiBarn',
  type: 'district',
  parent: refs.locations.scrapwheel_mill,
  at: [890, 540],
  notes: [
    [
      'The millhouse itself, roofed in patched red, blue and rusted iron, with a plank lean-to on its east side.',
    ],
  ],
})
