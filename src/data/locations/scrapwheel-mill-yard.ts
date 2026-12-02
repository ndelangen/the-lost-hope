import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'Scrapwheel Mill Yard',
  illustration: '/assets/locations/scrapwheel-mill-yard-illustration.webp',
  icon: 'gi/GiKnapsack',
  type: 'district',
  parent: refs.locations.scrapwheel_mill,
  at: [1065, 590],
  notes: [
    [
      'The packed-dirt yard east of the mill, with flour sacks and a hand cart, where the track to town meets the track out to the battlefield.',
    ],
  ],
})
