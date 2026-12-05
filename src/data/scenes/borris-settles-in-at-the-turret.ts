import { refs } from '#/data/generated/refs.ts'
import { create as createScene } from '#/definitions/scene.ts'

export default createScene({
  name: 'Borris settles in at The Turret',
  location: refs.locations.the_turret,
  npcs: [refs.npcs.borris],
  setup: [
    [
      refs.npcs.borris,
      ' has just come to ',
      refs.locations.rustmoor,
      '. He is a guest at ',
      refs.locations.the_turret,
      ', not its boss: he drinks and plays there like anyone else.',
    ],
  ],
  beats: [
    {
      title: 'An old friend at the tables',
      lines: [
        {
          do: [
            [refs.npcs.borris, ' is at the tables when the party walks in, and waves them over.'],
          ],
        },
        {
          speaker: refs.npcs.borris,
          say: [['I really like this town. I’m planning on staying a while.']],
        },
        {
          note: [
            [
              'Foreshadowing: if the party wants to find ',
              refs.npcs.borris,
              ' later, they will have to come back to ',
              refs.locations.rustmoor,
              '.',
            ],
          ],
        },
      ],
    },
  ],
})
