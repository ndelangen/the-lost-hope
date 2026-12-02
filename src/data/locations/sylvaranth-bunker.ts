import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'Sylvaranth Bunker',
  illustration: '/assets/locations/sylvaranth-bunker-illustration.webp',
  icon: 'gi/GiCaveEntrance',
  type: 'landmark',
  parent: refs.locations.sylvaranth,
  at: [120, 182],
  notes: [
    [
      'An old carved stone doorway into the foot of the cliff in the north-west corner of ',
      refs.locations.sylvaranth,
      ', reached by a path along the cliff.',
    ],
  ],
  background: [
    ['One of ', refs.items.the_twin_caskets, ' stands inside. Why it is here is still unknown.'],
  ],
})
