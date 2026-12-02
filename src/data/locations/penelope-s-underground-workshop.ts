import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'Penelope’s Underground Workshop',
  illustration: '/assets/locations/penelope-s-underground-workshop-illustration.webp',
  icon: 'gi/GiCauldron',
  type: 'district',
  parent: refs.locations.penelope_s_alchemy_shop,
  at: [525, 350],
  notes: [['The clean underground workshop beneath ', refs.locations.penelope_s_alchemy_shop, '.']],
})
