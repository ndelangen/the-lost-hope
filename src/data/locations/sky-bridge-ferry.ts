import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  icon: 'gi/GiBoatPropeller',
  name: 'Sky Bridge Ferry',
  illustration: '/assets/locations/sky-bridge-ferry-illustration.webp',
  map: { url: '/assets/maps/sky-bridge-ferry.jpg', width: 1536, height: 1024 },
})
