import { refs } from '#/data/generated/refs.ts'
import { create as createScene } from '#/definitions/scene.ts'

export default createScene({
  name: 'Thieves on the building site',
  location: refs.locations.rustmoor_guildhall,
  npcs: [refs.npcs.scrap_thief],
  setup: [
    [
      'A job from ',
      refs.scenes.the_rustmoor_job_board,
      ': copper pipe and rivets keep disappearing from the building site of the guildhall itself. 40 gp. It is a guild job for the guild, with ',
      refs.npcs.hex,
      ' right there, which makes it extra ironic.',
    ],
  ],
  beats: [
    {
      title: 'Clues on the site',
      lines: [
        {
          do: [
            [
              'Scaffolding, crates and stacks of pipe. The foreman shows them his tally board: chalk marks for what went missing, and when.',
            ],
          ],
        },
        {
          note: [
            [
              'A short trail of clues. Let any sensible idea find the next one; the checks are easy.',
            ],
            [
              'The tally: only copper and rivets go, never the iron. Whoever it is knows what sells. And they come every third night: the last was two nights ago, so tonight is next.',
            ],
            [
              'The fence: a loose board, and on its edge a faint silver glitter (Arcana or Medicine: Arcane Dust, rubbed off fingers).',
            ],
            [
              'The tracks: three sets in the dust, one dragging a foot. They lead to a scrap dealer who buys copper by weight, no questions asked.',
            ],
          ],
        },
      ],
    },
    {
      title: 'The fence',
      lines: [
        {
          do: [
            [
              'A grubby scrap stall with a scale and a locked tin. Fresh copper pipe lies on the pile, still with guild chalk marks on it.',
            ],
          ],
        },
        {
          note: [
            [
              'The dealer pays them in pinches of Dust, not coin. Pressed or bribed, he gives them up: three of them, living in a hut at the edge of the scrapyard, the one with the limp is their leader.',
            ],
          ],
        },
      ],
      outcomes: [
        {
          icon: 'gi/GiHourglass',
          when: [['They wait for tonight, as the tally says.']],
          response: [['At dusk the three slip in through the loose board, sacks in hand.']],
        },
        {
          icon: 'gi/GiWalk',
          when: [['They go to the hut.']],
          response: [
            [
              'A lean-to of scrap. Inside: sacks of copper, three bedrolls, and an empty Dust pouch licked clean. The thieves are there, or come back soon.',
            ],
          ],
        },
      ],
    },
    {
      title: 'Caught in the act',
      lines: [
        {
          do: [
            [
              'Three thin figures with sacks. When the light hits them: silver glitter in glassy eyes.',
            ],
          ],
        },
        {
          note: [['They are Dust users, stealing to buy more. They fight only if cornered.']],
        },
      ],
      fight: {
        opponents: [{ creature: refs.npcs.scrap_thief, count: 3 }],
        tactics: [['They drop the sacks and run at the first sign of a real fight.']],
      },
      outcomes: [
        {
          icon: 'gi/GiConversation',
          when: [['They talk instead.']],
          response: [
            [
              'The thieves are easy to scare and hard to reason with: all they think about is the next pinch of Dust. They give the loot back and promise anything.',
            ],
          ],
        },
      ],
    },
  ],
  outcomes: [
    {
      icon: 'gi/GiTakeMyMoney',
      when: [['The thefts stop.']],
      response: [
        [
          'The site foreman pays 40 gp. ',
          refs.npcs.hex,
          ' saw all of it: see ',
          refs.scenes.the_rustmoor_job_board,
          '.',
        ],
      ],
    },
  ],
})
