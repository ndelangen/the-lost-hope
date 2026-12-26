import { refs } from '#/data/generated/refs.ts'
import { create as createNPC } from '#/definitions/npc.ts'

export default createNPC({
  name: 'Jorry',
  location: refs.locations.the_caves_of_steel_holding_area,
  species: 'Human, changed by the aboleth',
  notes: [
    [
      'The tender of the ',
      refs.locations.the_caves_of_steel_holding_area,
      '. A big, gentle man who feeds the captives, changes their water and hums to them.',
    ],
  ],
  motivations: [['To make their stay comfortable. It is the only part he gets to decide.']],
  background: [
    ['Play him kind, and unable to meet anyone’s eye. He changes the subject to feeding times.'],
    [
      'He asks every captive for its name and remembers all of them. He has never told anyone. He gives ',
      refs.npcs.carrow,
      ' the bones afterwards, because he would rather see them made into something.',
    ],
  ],
  stats: refs.creatures.commoner,
})
