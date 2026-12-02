import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'Mortimer’s Underground Workshop',
  illustration: '/assets/locations/mortimer-s-underground-workshop-illustration.webp',
  icon: 'gi/GiApothecary',
  type: 'district',
  parent: refs.locations.mortimer_s_shop,
  at: [525, 350],
  notes: [['The underground workshop beneath ', refs.locations.mortimer_s_shop, '.']],
})
