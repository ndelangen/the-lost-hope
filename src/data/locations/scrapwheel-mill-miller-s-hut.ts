import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: "Scrapwheel Mill Miller's Hut",
  illustration: '/assets/locations/scrapwheel-mill-miller-s-hut-illustration.webp',
  icon: 'gi/GiHut',
  type: 'building',
  parent: refs.locations.scrapwheel_mill,
  at: [1172, 512],
  notes: [["The miller's small hut, east of the yard."]],
})
