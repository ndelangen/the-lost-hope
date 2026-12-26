import { refs } from '#/data/generated/refs.ts'
import { create as createNPC } from '#/definitions/npc.ts'

export default createNPC({
  name: 'Lissel',
  avatar: '/assets/npcs/lissel-portrait.webp',
  location: refs.locations.the_caves_of_steel,
  species: 'Human, changed by the aboleth',
  notes: [
    [
      'A teacher of the youngest children of ',
      refs.locations.the_caves_of_steel,
      ', and the sister of ',
      refs.npcs.skipper_gubb,
      '. She has his loud voice and uses it on forty children at once.',
    ],
  ],
  motivations: [
    [
      'To answer her children’s questions about the world above. ',
      refs.npcs.old_murl,
      ' helps out by telling them stories, and she loves every wrong word of it.',
    ],
  ],
  background: [
    ['Play her cheerful and out of breath, usually with a child hanging from each arm.'],
    [
      'She teaches the laws of ',
      refs.npcs.the_11th_marshal,
      ' as a clapping game. The children think it is a nice song.',
    ],
  ],
  stats: refs.creatures.commoner,
})
