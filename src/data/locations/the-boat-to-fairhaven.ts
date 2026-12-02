import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'Aboard the Fairhaven boat',
  aboard: refs.vehicles.the_fairhaven_boat,
  illustration: '/assets/locations/the-boat-to-fairhaven-illustration.webp',
  icon: 'gi/GiSailboat',
  type: 'route',
  parent: refs.locations.the_sundered_march,
})
