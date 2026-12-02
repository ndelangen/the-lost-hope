import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'Sylvaranth Council Tree',
  illustration: '/assets/locations/sylvaranth-council-tree-illustration.webp',
  icon: 'gi/GiTreehouse',
  type: 'building',
  parent: refs.locations.sylvaranth,
  at: [648, 340],
  notes: [
    [
      'The largest of the giant hollow trees of ',
      refs.locations.sylvaranth,
      ', beside the pool under the waterfall: the seat of the elders and a shared hall, with huts hanging from its limbs.',
    ],
  ],
})
