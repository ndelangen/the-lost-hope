import { refs } from '#/data/generated/refs.ts'
import { create as createNPC } from '#/definitions/npc.ts'

export default createNPC({
  name: 'Tobin Reedwhistle',
  avatar: '/assets/npcs/tobin-reedwhistle-portrait.webp',
  notes: [
    [
      'A worn, bitter travelling bard who thinks nothing lasts. He smokes a high-tech folding pipe, like a metal robotic armadillo without a head: scaled bands that roll up into a ball, and a ringed tail for a stem.',
    ],
  ],
  motivations: [
    [
      'He has watched town after town forget itself and decided that is the honest end of everything: songs, names, the people you loved. He still plays because his hands know how, not because he thinks it matters. He is not cruel, just flat and a little mocking, and he does not hold eye contact for long.',
    ],
  ],
  background: [
    [
      'What he smokes in his pipe is Arcane Dust. As he sees it, the Dust takes nothing the world was not going to take anyway; it only saves him the wait.',
    ],
  ],
  stats: refs.creatures.commoner,
})
