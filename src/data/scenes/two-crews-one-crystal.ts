import { refs } from '#/data/generated/refs.ts'
import { create as createScene } from '#/definitions/scene.ts'

export default createScene({
  name: 'Two crews, one crystal',
  location: refs.locations.scam_yard_claim_floor,
  illustrations: ['/assets/scenes/two-crews-one-crystal.webp'],
  npcs: [refs.npcs.grisk, refs.npcs.brakka, refs.npcs.vesk],
  setup: [
    [
      'A job from ',
      refs.scenes.the_rustmoor_job_board,
      ', posted by ',
      refs.npcs.grisk,
      ' of ',
      refs.organizations.scam,
      ': two salvage crews claim the same find, and one of them is lying. 40 gp to say which.',
    ],
    [
      'A short “which of these two is lying” mystery. ',
      refs.npcs.vesk,
      ' is lying; ',
      refs.npcs.brakka,
      ' is telling the truth.',
    ],
  ],
  beats: [
    {
      title: 'The dispute',
      lines: [
        {
          do: [
            [
              'In the SCAM yard, among heaps of tagged salvage, sits the prize: an intact airship engine crystal, still faintly glowing. Two crew bosses glare at each other across it.',
            ],
          ],
        },
        {
          speaker: refs.npcs.brakka,
          say: [
            [
              'My crew found it yesterday at dawn, in the engine room of the Stormgull. We went for a cart. When we came back, his lot had it.',
            ],
          ],
        },
        {
          speaker: refs.npcs.vesk,
          say: [
            [
              'We found it two days ago. Chalked our claim on the hull, wrapped it in canvas, left it for pickup. Her crew tried to steal it.',
            ],
          ],
        },
        {
          note: [
            ['Both are convincing, and ', refs.npcs.grisk, ' cannot tell. The clues decide it.'],
          ],
        },
      ],
    },
    {
      title: 'The wreck',
      lines: [
        {
          do: [
            [
              'The Stormgull lies on its side out on ',
              refs.locations.the_old_battlefield,
              ', half drifted over with dust. A claim mark is chalked on its hull.',
            ],
          ],
        },
        {
          note: [
            [
              'The chalk is crisp and clean, but the wind dusts everything out here every day: a two-day-old mark would be half buried. It is fresh.',
            ],
            [
              'The crystal’s mounting bolts were sawn through, and the filings on the engine-room floor are still bright, not rusted. It came out recently, with a saw.',
            ],
          ],
        },
      ],
    },
    {
      title: 'The crews',
      lines: [
        {
          note: [
            [
              refs.npcs.brakka,
              '’s crew carries hacksaws, and one blade is worn shiny. ',
              refs.npcs.vesk,
              '’s crew works with crowbars.',
            ],
            [
              'The tavern keeper remembers ',
              refs.npcs.vesk,
              '’s crew drinking all day two days ago, celebrating some other find. They were not out at the wreck.',
            ],
            [
              'Before the verdict, ',
              refs.npcs.vesk,
              ' finds the party alone and offers them a cut of the crystal to name ',
              refs.npcs.brakka,
              ' as the liar.',
            ],
          ],
        },
      ],
    },
    {
      title: 'The confrontation',
      lines: [
        {
          do: [['Back in the yard, with both crews and ', refs.npcs.grisk, ' listening.']],
        },
        {
          note: [
            [
              'Faced with the clues, ',
              refs.npcs.vesk,
              '’s smile cracks: he saw ',
              refs.npcs.brakka,
              '’s crew leave for a cart, slipped in, chalked the hull and carried the crystal off.',
            ],
          ],
        },
      ],
      outcomes: [
        {
          icon: 'gi/GiLaurels',
          when: [['They name Vesk.']],
          response: [
            [
              refs.npcs.grisk,
              ' awards the crystal to ',
              refs.npcs.brakka,
              '. ',
              refs.npcs.vesk,
              ' may hold a grudge.',
            ],
          ],
        },
        {
          icon: 'gi/GiTakeMyMoney',
          when: [['They take Vesk’s bribe and name Brakka.']],
          response: [
            [
              refs.npcs.vesk,
              ' gets the crystal and pays up. ',
              refs.npcs.brakka,
              '’s crew knows the truth, and Rustmoor is a small town.',
            ],
          ],
        },
      ],
    },
  ],
  outcomes: [
    {
      icon: 'gi/GiTakeMyMoney',
      when: [['The verdict is given.']],
      response: [
        [
          refs.npcs.grisk,
          ' pays 40 gp, and they head back to the guildhall: see ',
          refs.scenes.the_rustmoor_job_board,
          '.',
        ],
      ],
    },
  ],
})
