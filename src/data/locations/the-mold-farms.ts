import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'The Mold Farms',
  icon: 'gi/GiMushroomsCluster',
  type: 'building',
  parent: refs.locations.the_caves_of_steel,
  at: [2110, 330],
  notes: [
    [
      'Rack upon rack of shallow steel trays beside ',
      refs.locations.the_grand_hall,
      ', each with its own carpet of mold: grey, blue, orange, hairy. It is the greenest-smelling place in ',
      refs.locations.the_caves_of_steel,
      ', and the people are proud of it.',
    ],
  ],
})
