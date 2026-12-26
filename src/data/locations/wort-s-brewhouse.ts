import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'Wort’s Brewhouse',
  icon: 'gi/GiBrandyBottle',
  type: 'building',
  parent: refs.locations.the_caves_of_steel,
  at: [2130, 1190],
  notes: [
    [
      'A hot, dripping room of copper pipes in the industry levels of ',
      refs.locations.the_caves_of_steel,
      '. Seaweed goes in at one end and comes out as ',
      refs.items.bottle_of_seaweed_booze,
      ' at the other. The still is an old subship boiler, porthole and all.',
    ],
  ],
})
