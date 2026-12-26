import { refs } from '#/data/generated/refs.ts'
import { create as createNPC } from '#/definitions/npc.ts'

export default createNPC({
  name: 'Ossa',
  location: refs.locations.the_quiet_rooms,
  species: 'Human, changed by the aboleth',
  notes: [
    [
      'The healer of ',
      refs.locations.the_quiet_rooms,
      '. Small, soft-spoken and very hard to shock. She treats burns from ',
      refs.locations.the_mending_floor,
      ' and holes made by people ',
      refs.npcs.pell,
      ' is teaching to use the harpoon.',
    ],
  ],
  motivations: [
    [
      'To help the few who took Arcane Dust. She does not know how, and hopes somebody from outside does.',
    ],
  ],
  background: [
    ['Play her calm. She asks a question, waits, and lets the silence do the work.'],
    [
      'The people who took the Dust sit in her back room. They are fed, washed and kept company. One of them is the brother of ',
      refs.npcs.kettil,
      ', who no longer knows him.',
    ],
  ],
  stats: refs.creatures.commoner,
})
