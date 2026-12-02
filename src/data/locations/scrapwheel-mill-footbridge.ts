import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'Scrapwheel Mill Footbridge',
  illustration: '/assets/locations/scrapwheel-mill-footbridge-illustration.webp',
  icon: 'gi/GiBridge',
  type: 'landmark',
  parent: refs.locations.scrapwheel_mill,
  at: [742, 725],
  notes: [
    [
      'A narrow plank footbridge over the trickle of sludge below the wheel, joining the west-bank path to the mill.',
    ],
  ],
})
