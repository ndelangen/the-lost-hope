import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'The Patient Heron',
  illustration: '/assets/locations/the-patient-heron-illustration.webp',
  type: 'route',
  parent: refs.locations.world,
  notes: [['A trading ship under ', refs.npcs.the_merchant_skipper, '.']],
})
