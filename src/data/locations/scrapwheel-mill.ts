import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'Scrapwheel Mill',
  illustration: '/assets/locations/scrapwheel-mill-illustration.webp',
  icon: 'gi/GiWaterMill',
  type: 'building',
  parent: refs.locations.rustmoor,
  at: [760, 930],
  map: { url: '/assets/maps/scrapwheel-mill.jpg', width: 1536, height: 1024 },
  notes: [
    [
      'A ramshackle grain mill of timber and patched corrugated iron on the muddy flats at the edge of ',
      refs.locations.rustmoor,
      ', where the sludge river leaves town. Its huge water wheel is built of riveted scrap iron. Its battle map covers about 128 by 85 metres, north up.',
    ],
  ],
})
