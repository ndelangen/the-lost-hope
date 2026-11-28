import { refs } from '#/data/generated/refs.ts'
import { create as createArc } from '#/definitions/arc.ts'

export default createArc({
  name: 'Cassian’s past',
  icon: 'gi/GiCrystalBall',
  direction: [
    [
      'What did ',
      refs.pcs.cassian_veyl,
      ' leave behind as a false medium, and what is the gift he does not know he has?',
    ],
  ],
  plots: [
    {
      name: 'Comforting words',
      hook: [
        [
          'Something ',
          refs.pcs.cassian_veyl,
          ' says to comfort a grieving man turns up later as that man’s own memory.',
        ],
      ],
      scene: refs.scenes.boozy_asks_cassian_about_the_dead,
    },
    {
      name: 'An old client',
      hook: [
        [
          'One of the people ',
          refs.pcs.cassian_veyl,
          ' lied to as a medium is travelling with the party, and half-recognises him.',
        ],
      ],
      npcs: [refs.npcs.jake_kinner],
    },
    {
      name: 'The stone map',
      hook: [
        [
          'The pale lines on the stone ',
          refs.pcs.cassian_veyl,
          ' got from his old mentor are a real coastline. Someone who has sailed it can say where.',
        ],
      ],
      npcs: [refs.npcs.hagel_boos],
    },
  ],
})
