import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'The Misty Hollow',
  illustration: '/assets/locations/the-misty-hollow-illustration.webp',
  icon: 'gi/GiHastyGrave',
  type: 'wilderness',
  parent: refs.locations.verdant_haven,
  at: [170, 790],
  notes: [
    [
      'A damp hollow at the forest edge south-west of ',
      refs.locations.verdant_haven,
      ', where low mist gathers.',
    ],
  ],
})
