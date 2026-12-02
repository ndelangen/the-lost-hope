import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'Sylvia’s Quarters',
  illustration: '/assets/locations/sylvia-s-quarters-illustration.webp',
  icon: 'gi/GiCaptainHatProfile',
  type: 'district',
  parent: refs.locations.the_flying_whale,
  at: [330, 680],
  notes: [['The private room of ', refs.npcs.sylvia, ' aboard her flying bazaar.']],
})
