import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'Lower Stables',
  illustration: '/assets/locations/lower-stables-illustration.webp',
  icon: 'gi/GiStable',
  type: 'district',
  parent: refs.locations.the_flying_whale,
  at: [700, 1000],
  notes: [['The lowest stable area aboard ', refs.locations.the_flying_whale, '.']],
})
