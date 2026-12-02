import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'Scrapwheel Mill Wheel',
  illustration: '/assets/locations/scrapwheel-mill-wheel-illustration.webp',
  icon: 'gi/GiWaterMill',
  type: 'landmark',
  parent: refs.locations.scrapwheel_mill,
  at: [718, 545],
  notes: [
    [
      "The mill's twelve-metre water wheel of riveted scrap iron and timber, on the west wall of the mill. Its axle runs into the millhouse.",
    ],
  ],
})
