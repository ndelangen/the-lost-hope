import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'Sylvaranth War Memorial',
  illustration: '/assets/locations/sylvaranth-war-memorial-illustration.webp',
  icon: 'gi/GiDolmen',
  type: 'landmark',
  parent: refs.locations.sylvaranth,
  at: [282, 772],
  notes: [
    [
      'A ring of standing stones round one young tree in ',
      refs.locations.sylvaranth,
      ', remembering the elves lost in the Second Great War.',
    ],
  ],
})
