import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'Flying Bazaar Kitchen',
  illustration: '/assets/locations/flying-bazaar-kitchen-illustration.webp',
  icon: 'gi/GiKitchenKnives',
  type: 'district',
  parent: refs.locations.the_flying_whale,
  at: [1960, 1230],
  notes: [['The kitchen aboard ', refs.locations.the_flying_whale, '.']],
})
