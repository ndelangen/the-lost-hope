import { refs } from '#/data/generated/refs.ts'
import { create as createArc } from '#/definitions/arc.ts'

export default createArc({
  name: 'Swift’s demon broom',
  icon: 'gi/GiMagicBroom',
  direction: [
    [
      'Can ',
      refs.pcs.swift_starblade,
      ' get the ',
      refs.items.demon_possessed_flying_broom,
      ' back, and at what price?',
    ],
  ],
  quests: [refs.quests.recover_swift_s_flying_broom],
  plots: [
    {
      name: 'Taming the demon broom',
      status: 'closed',
      npcs: [refs.npcs.mr_bumblefoot],
      events: [refs.events.n2_e046, refs.events.n2_e064, refs.events.n2_e067],
    },
    {
      name: 'The broom at the Fiddler’s table',
      status: 'closed',
      npcs: [refs.npcs.the_fiddler],
      events: [refs.events.n2_e105],
    },
    {
      name: 'A crossroads ritual',
      status: 'closed',
      npcs: [refs.npcs.sarogarth],
      events: [refs.events.n2_e163, refs.events.n2_e167],
    },
    {
      name: 'The heart of an innocent',
      hook: [
        [
          'The demon wants an innocent, through either door: the crossroads ritual takes the heart of one, the broom closet behind ',
          refs.items.swifts_silver_container,
          '’s key takes the whole person, locked in where the broom stands. Who would the party accept, and who would stop them?',
        ],
      ],
    },
    {
      name: 'The Hand’s offer',
      hook: [
        [
          refs.npcs.silas_wren,
          ' offered ',
          refs.pcs.swift_starblade,
          ' a route back to the ',
          refs.items.demon_possessed_flying_broom,
          ' in return for joining ',
          refs.organizations.the_eyeless_hand,
          '. He has not answered.',
        ],
      ],
      events: [refs.events.n2_e208, refs.events.n2_e219, refs.events.n2_e227],
      notes: [
        [
          refs.npcs.silas_wren,
          ' also offered ',
          refs.pcs.swift_starblade,
          ' the recovered cruiser’s captaincy if he helped the Hand keep it. The party handed the cruiser over in ',
          refs.events.n2_e230,
          '.',
        ],
      ],
    },
  ],
})
