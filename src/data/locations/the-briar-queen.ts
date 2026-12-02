import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'The Briar Queen',
  illustration: '/assets/locations/the-briar-queen-illustration.webp',
  type: 'route',
  parent: refs.locations.world,
  notes: [['The pirate ship of ', refs.npcs.captain_blackthorn, '.']],
})
