import { refs } from '#/data/generated/refs.ts'
import { create as createScene } from '#/definitions/scene.ts'

export default createScene({
  name: 'Salvage escort',
  location: refs.locations.the_old_battlefield,
  illustrations: ['/assets/scenes/salvage-escort.webp'],
  npcs: [refs.npcs.rustmoor_scavenger],
  setup: [
    [
      'A job from ',
      refs.scenes.the_rustmoor_job_board,
      ': a scavenger crew is hauling a huge cannon barrel out of ',
      refs.locations.the_old_battlefield,
      ' on a creaking cart, and wants guards. 60 gp.',
    ],
  ],
  beats: [
    {
      title: 'Hauling the barrel',
      lines: [
        {
          do: [
            [
              'Four scavengers, two mules and a cart groaning under a cannon barrel, crawling between wrecks and dust drifts.',
            ],
          ],
        },
        {
          speaker: refs.npcs.rustmoor_scavenger,
          say: [['Keep your eyes open. Out here, things smell iron.']],
        },
      ],
    },
    {
      title: 'Something smells the metal',
      lines: [
        {
          do: [
            [
              'Feathery antennae rise over a ridge of scrap, then more, and more. Eight armoured, bug-like beasts come scuttling over the wrecks. They ignore the cart. They are all heading for ',
              refs.pcs.auren,
              '.',
            ],
          ],
        },
        {
          note: [
            [
              'These rust monsters prefer precious and special metals to plain iron. The cannon barrel is cheap iron, so they leave it. ',
              refs.pcs.auren,
              '’s body is iron and special runic metals: the best meal on the battlefield. Every one of them swarms him, and the party ends up protecting ',
              refs.pcs.auren,
              ' rather than the cargo they were hired to guard.',
            ],
            [
              refs.pcs.auren,
              '’s body counts as iron: each antennae touch lowers his AC by 1, down to as low as 10. The party can take them; the danger is how low he ends up. He mends himself overnight with Mending, which takes hours (like ',
              refs.pcs.jim,
              ' mending a whole bridge), so his AC is back by morning, but any other job that day is real risk for him. ',
              refs.pcs.devan,
              '’s plate +1 is magical and safe, but a nonmagical metal shield rusts the same way, and any nonmagical metal weapon that hits a rust monster corrodes.',
            ],
          ],
        },
      ],
      fight: {
        opponents: [{ creature: refs.beasts.rust_monster, count: 8 }],
        allies: [{ creature: refs.npcs.rustmoor_scavenger, count: 4 }],
        tactics: [
          [
            'They all go for ',
            refs.pcs.auren,
            ', climbing over each other to touch him, and only turn on someone else who carries precious metal or gets in the way. The scavengers run behind the cart at the first bite.',
          ],
        ],
      },
      outcomes: [
        {
          icon: 'gi/GiHand',
          when: [['They throw coins, jewellery or other precious metal to distract them.']],
          response: [
            [
              'It works: each one that gets precious metal stops to eat it. Plain iron scrap barely slows them.',
            ],
          ],
        },
      ],
    },
  ],
  outcomes: [
    {
      icon: 'gi/GiTakeMyMoney',
      when: [['The barrel reaches town.']],
      response: [
        [
          'The crew pays 60 gp, and they head back to the guildhall: see ',
          refs.scenes.the_rustmoor_job_board,
          '.',
        ],
      ],
    },
  ],
})
