import { refs } from '#/data/generated/refs.ts'
import { create as createArc } from '#/definitions/arc.ts'

export default createArc({
  name: 'Borris’s Rustmoor crew',
  icon: 'gi/GiCementShoes',
  direction: [
    [
      'Will the party help ',
      refs.npcs.borris,
      ' become the crime boss of ',
      refs.locations.rustmoor,
      ' by sending him a crew?',
    ],
  ],
  plots: [
    {
      name: 'Send them to Borris',
      hook: [
        [
          'Any criminal the party meets, anywhere, can be sent to ',
          refs.locations.rustmoor,
          ' to ask for ',
          refs.npcs.borris,
          '.',
        ],
      ],
      notes: [
        [
          'The more criminals they send, the stronger ',
          refs.npcs.borris,
          ' gets and the more grateful he is. What that gratitude looks like is not decided yet.',
        ],
      ],
      scene: refs.scenes.borris_settles_in_at_the_turret,
    },
  ],
})
