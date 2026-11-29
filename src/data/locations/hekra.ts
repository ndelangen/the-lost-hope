import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'Hekra',
  publicMapLandmark: true,
  icon: 'gi/GiSnowflake1',
  type: 'continent',
  parent: refs.locations.world,
  at: [378, 374],
  map: { url: '/assets/maps/hekra.jpg', width: 1536, height: 1024 },
  notes: [['The north-western continent, home of Hekragoth.']],
})
