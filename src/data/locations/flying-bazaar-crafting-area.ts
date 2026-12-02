import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'Flying Bazaar Crafting Area',
  illustration: '/assets/locations/flying-bazaar-crafting-area-illustration.webp',
  icon: 'gi/GiAnvilImpact',
  type: 'district',
  parent: refs.locations.the_flying_whale,
  at: [2780, 1170],
  notes: [['A crafting area aboard ', refs.locations.the_flying_whale, '.']],
})
