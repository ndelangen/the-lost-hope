import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'Aboard the Fairhaven Evacuation Ship',
  aboard: refs.vehicles.fairhaven_evacuation_ship,
  illustration: '/assets/locations/fairhaven-evacuation-ship-illustration.webp',
  icon: 'lucide/Ship',
  type: 'route',
  parent: refs.locations.sea_of_unknown,
})
