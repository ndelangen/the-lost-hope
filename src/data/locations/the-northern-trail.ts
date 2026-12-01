import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'The Northern Trail',
  icon: 'gi/GiPathDistance',
  type: 'wilderness',
  parent: refs.locations.verdant_haven,
  at: [380, 140],
  notes: [
    [
      'A narrow trail through the old forest north-west of ',
      refs.locations.verdant_haven,
      ', under a thick canopy.',
    ],
  ],
})
