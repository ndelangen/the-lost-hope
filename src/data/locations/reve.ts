import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'Reve',
  illustration: '/assets/locations/reve-illustration.webp',
  icon: 'gi/GiMountains',
  type: 'region',
  parent: refs.locations.the_sundered_march,
  at: [1628, 553],
  map: { url: '/assets/maps/reve.jpg', width: 3072, height: 2048 },
  notes: [['A region of ', refs.locations.ethium, '. Its name is not a hidden clue.']],
})
