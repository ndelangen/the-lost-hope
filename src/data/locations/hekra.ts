import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'Hekra',
  illustration: '/assets/locations/hekra-illustration.webp',
  publicMapLandmark: true,
  icon: 'gi/GiSnowflake1',
  type: 'continent',
  parent: refs.locations.world,
  at: [378, 374],
  map: { url: '/assets/maps/hekra.jpg', width: 3072, height: 2048 },
  notes: [['The north-western continent, home of Hekragoth.']],
})
