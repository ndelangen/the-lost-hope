import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'The boat to Fairhaven',
  illustration: '/assets/locations/the-boat-to-fairhaven-illustration.webp',
  icon: 'gi/GiSailboat',
  type: 'route',
  parent: refs.locations.the_sundered_march,
  notes: [
    ['A vessel running between ', refs.locations.badesh, ' and ', refs.locations.fairhaven, '.'],
  ],
})
