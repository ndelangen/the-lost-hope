import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'Fairhaven Evacuation Ship',
  illustration: '/assets/locations/fairhaven-evacuation-ship-illustration.webp',
  icon: 'lucide/Ship',
  type: 'route',
  parent: refs.locations.sea_of_unknown,
  notes: [['An otherwise unnamed civilian transport vessel from ', refs.locations.fairhaven, '.']],
})
