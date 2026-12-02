import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'Feywild',
  illustration: '/assets/locations/feywild-illustration.webp',
  icon: 'gi/GiFairyWand',
  notes: [
    [
      'A realm toward which ',
      refs.npcs.crowy,
      ' is guiding the party. The exact destination within it remains unknown.',
    ],
  ],
})
