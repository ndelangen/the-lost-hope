import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'The Weaving Room',
  icon: 'gi/GiRolledCloth',
  type: 'building',
  parent: refs.locations.the_caves_of_steel,
  at: [1240, 1010],
  notes: [
    [
      'A long common room among the dwellings of ',
      refs.locations.the_caves_of_steel,
      ', full of looms and wet seaweed fibre hung up to dry. All the cloth in the Caves is made here. It is undyed, coarse and always a little damp.',
    ],
  ],
})
