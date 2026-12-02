import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'Aboard the Briar Queen',
  aboard: refs.vehicles.the_briar_queen,
  illustration: '/assets/locations/the-briar-queen-illustration.webp',
  type: 'route',
  parent: refs.locations.world,
})
