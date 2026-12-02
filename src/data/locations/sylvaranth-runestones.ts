import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'Sylvaranth Runestones',
  illustration: '/assets/locations/sylvaranth-runestones-illustration.webp',
  icon: 'gi/GiRuneStone',
  type: 'landmark',
  parent: refs.locations.sylvaranth,
  at: [1330, 420],
  notes: [
    [
      'A meadow on the east side of ',
      refs.locations.sylvaranth,
      ' where runestones lie flat in the grass, laid out in spirals and rings.',
    ],
  ],
})
