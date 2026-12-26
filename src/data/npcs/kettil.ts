import { refs } from '#/data/generated/refs.ts'
import { create as createNPC } from '#/definitions/npc.ts'

export default createNPC({
  name: 'Kettil',
  location: refs.locations.the_caves_of_steel_generator_room,
  species: 'Human, changed by the aboleth',
  notes: [
    [
      'The keeper of ',
      refs.locations.the_caves_of_steel_generator_room,
      '. He counts every barrel in and every barrel out, out loud, and keeps the lamps of the Caves burning.',
    ],
  ],
  motivations: [['To keep the lights on, and to keep the barrels shut. His brother opened one.']],
  background: [
    [
      'Play him friendly until someone touches a barrel. Then he goes quiet, stands in front of it and says no.',
    ],
    [
      'He visits his brother in ',
      refs.locations.the_quiet_rooms,
      ' every day and introduces himself again each time.',
    ],
  ],
  stats: refs.creatures.commoner,
})
