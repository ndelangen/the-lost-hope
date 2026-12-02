import { refs } from '#/data/generated/refs.ts'
import { create as createScene } from '#/definitions/scene.ts'

export default createScene({
  name: 'The clogged mill',
  location: refs.locations.scrapwheel_mill_junk_dam,
  illustrations: ['/assets/scenes/the-clogged-mill.webp'],
  setup: [
    [
      'A job from ',
      refs.scenes.the_rustmoor_job_board,
      ': the sludge river through ',
      refs.locations.rustmoor,
      ' has backed up against a mill wheel, and something lives in the blockage. 80 gp.',
    ],
  ],
  beats: [
    {
      title: 'The stuck wheel',
      lines: [
        {
          do: [
            [
              'A big scrap-iron water wheel stands still in a stinking dam of sludge, rags and junk. Bubbles rise from the middle. The miller keeps well back.',
            ],
          ],
        },
      ],
    },
    {
      title: 'Food?',
      lines: [
        {
          do: [
            [
              'An eye on a stalk rises out of the muck. A voice speaks inside their heads, simple and hungry: “FOOD? YOU BRING FOOD?”',
            ],
          ],
        },
        {
          note: [
            [
              'It is an ',
              refs.beasts.otyugh,
              ', and it would rather bargain than fight. It wants garbage, lots of it.',
            ],
            [
              'What it wants, in order of delight: rotten meat and offal, spoiled food and slops, then anything that stinks. Clean food bores it. Metal and stone it spits out. It is not clever and not cruel, just hungry, and it found the dam because the town’s waste washes into it.',
            ],
          ],
        },
      ],
      fight: {
        opponents: [{ creature: refs.beasts.otyugh, count: 1 }],
        tactics: [
          [
            'It grabs the nearest two with its tentacles and slams them together. Below half its hit points it sinks into the sludge and swims off downstream.',
          ],
        ],
      },
      outcomes: [
        {
          icon: 'gi/GiPointing',
          when: [['They point it to a better dump.']],
          response: [
            [
              'Rustmoor has plenty. It wants to be sure first: someone has to lead it there or describe it well (Persuasion, easy). Then it heaves itself out and goes. The wheel turns again.',
            ],
          ],
        },
        {
          icon: 'gi/GiWoodenCrate',
          when: [['They bring it food.']],
          response: [
            [
              'A barrel of slops from a tavern kitchen, or offal from a butcher, lured downstream. It follows the smell happily, out of the wheel.',
            ],
          ],
        },
        {
          icon: 'gi/GiShakingHands',
          when: [['They give it a job.']],
          response: [
            [
              'The best ending: talk the miller (or the guild) into letting it live in a waste pit and eat the town’s rubbish. Rustmoor gets a garbage disposal, and the otyugh gets dinner forever. It will remember them fondly, and loudly, in their heads.',
            ],
          ],
        },
        {
          icon: 'gi/GiCrossedSwords',
          when: [['They fight it.']],
          response: [['A messy fight in knee-deep sludge. Its bite carries disease.']],
        },
      ],
    },
  ],
  outcomes: [
    {
      icon: 'gi/GiTakeMyMoney',
      when: [['The wheel turns again.']],
      response: [
        [
          'The miller pays 80 gp, and they head back to the guildhall: see ',
          refs.scenes.the_rustmoor_job_board,
          '.',
        ],
      ],
    },
  ],
})
