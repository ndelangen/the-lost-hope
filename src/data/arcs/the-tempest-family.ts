import { refs } from '#/data/generated/refs.ts'
import { create as createArc } from '#/definitions/arc.ts'

export default createArc({
  name: 'The Tempest family',
  icon: 'gi/GiBoltEye',
  direction: [['Who rules Tempest, who owes them, and where does the party stand?']],
  quests: [refs.quests.settle_the_shipwright_s_favors, refs.quests.recover_ride_the_lightning],
  plots: [
    {
      name: 'Summoned to Tempest',
      status: 'closed',
      npcs: [refs.npcs.onana_tempest],
      events: [
        refs.events.n2_e168,
        refs.events.n2_e169,
        refs.events.n2_e170,
        refs.events.n2_e171,
        refs.events.n2_e172,
        refs.events.n2_e173,
      ],
    },
    {
      name: 'The airship and the shipwright',
      status: 'closed',
      npcs: [refs.npcs.esia],
      events: [refs.events.n2_e179, refs.events.n2_e180, refs.events.n2_e181, refs.events.n2_e182],
    },
    {
      name: 'The gang’s stories',
      status: 'closed',
      npcs: [refs.npcs.skynet_gang_leader, refs.npcs.barbara],
      events: [refs.events.n2_e183, refs.events.n2_e184],
    },
    {
      name: 'The shipwright’s favours',
      hook: [
        [
          refs.npcs.esia,
          ' is owed two favours, and dies in the purge. What does the party do when they learn the favours were meant to get Tempests killed?',
        ],
      ],
      npcs: [refs.npcs.esia, refs.npcs.charles_tempest],
    },
    {
      name: 'The islands in chaos',
      hook: [
        [
          'The beams have struck, the streets are packed, and the army is rolling out. Where do ',
          refs.pcs.devan,
          ' and ',
          refs.pcs.cassian_veyl,
          ' go?',
        ],
      ],
      scene: refs.scenes.chaos_on_the_sky_islands,
      events: [refs.events.n2_e209, refs.events.n2_e212, refs.events.n2_e215],
      notes: [
        [
          refs.pcs.devan,
          ' and ',
          refs.pcs.cassian_veyl,
          ' crossed to ',
          refs.locations.nimbus,
          '; the party and the troops of ',
          refs.npcs.captain_garran,
          ' helped the residents. The fallen ferry passengers were not accounted for.',
        ],
      ],
    },
    {
      name: 'The crossing is shut',
      status: 'closed',
      hook: [['The beam took a ferry, and the army is taking the other. How do they get across?']],
      scene: refs.scenes.the_clogged_ferry_landing,
      events: [refs.events.n2_e212, refs.events.n2_e213],
      notes: [
        [
          'The ferryman refused passage. ',
          refs.pcs.auren,
          ' arrived with ',
          refs.vehicles.little_purple,
          ' and provided the crossing; the prepared military confrontation at the ferry was not played.',
        ],
      ],
    },
    {
      name: 'Taking the airship early',
      status: 'closed',
      hook: [
        [refs.vehicles.little_purple, ' has been delivered and flown, but remains unfinished.'],
      ],
      scene: refs.scenes.the_ents_hold_the_shipyard,
      events: [refs.events.n2_e213],
      notes: [
        [
          refs.pcs.auren,
          ' delivered ',
          refs.vehicles.little_purple,
          ' before it was finished, with its crystal not fully charged. The party did not play through the prepared shipyard confrontation.',
        ],
      ],
    },
    {
      name: 'A shadow on the crossing',
      status: 'closed',
      hook: [
        [
          'A battle-cruiser orders them to heave to and casts its hooks. Do they run, cut loose, talk, or stop?',
        ],
      ],
      scene: refs.scenes.running_from_the_battle_cruiser,
      events: [refs.events.n2_e214],
      notes: [
        [
          'The party cut the grappling hooks and reached ',
          refs.locations.nimbus,
          ' without being boarded. The cruiser followed them there.',
        ],
      ],
    },
    {
      name: 'Impounded',
      status: 'closed',
      hook: [['', refs.npcs.onana_tempest, ' is seizing every vessel for the war, theirs too.']],
      scene: refs.scenes.boarded_by_the_battle_cruiser,
      events: [refs.events.n2_e215, refs.events.n2_e219, refs.events.n2_e232],
      notes: [
        [
          'The party met ',
          refs.npcs.captain_garran,
          ' on the Nimbus docks, not through a completed boarding during the crossing. ',
          refs.vehicles.little_purple,
          ' was subsequently held aboard ',
          refs.vehicles.master_of_puppets,
          '.',
        ],
      ],
    },
    {
      name: 'Collecting the rest',
      status: 'closed',
      hook: [
        [
          'The cruiser puts in at the docks of ',
          refs.locations.nimbus,
          ' to look at where the beam struck. Can the party find ',
          refs.pcs.swift_starblade,
          ' before the captain loses patience?',
        ],
      ],
      scene: refs.scenes.picking_up_swift_at_nimbus,
      events: [refs.events.n2_e215],
      notes: [
        [
          'The party reunited with ',
          refs.pcs.swift_starblade,
          ' at the Nimbus harbor and helped the civilians before reporting to ',
          refs.npcs.onana_tempest,
          '.',
        ],
      ],
    },
    {
      name: 'The Tempests go to war',
      status: 'closed',
      hook: [
        [
          refs.npcs.onana_tempest,
          ' will return their vessel for a promise to help. Will the party stand with him?',
        ],
      ],
      npcs: [refs.npcs.the_father],
      scene: refs.scenes.onana_calls_the_party_to_war,
      events: [refs.events.n2_e219, refs.events.n2_e220],
      notes: [
        [
          'The party accepted the recovery mission. The party could not tell which of their thoughts ',
          refs.npcs.onana_tempest,
          ' had probed. He kept his promise to return ',
          refs.vehicles.little_purple,
          ' in ',
          refs.events.n2_e232,
          '.',
        ],
      ],
    },
    {
      name: 'Getting aboard',
      status: 'closed',
      hook: [
        [
          'A boarding torpedo that holds one person at a time, or a way of their own. How does the party get onto ',
          refs.vehicles.ride_the_lightning,
          '?',
        ],
      ],
      scene: refs.scenes.boarding_ride_the_lightning,
      events: [refs.events.n2_e221],
      notes: [
        [
          'All four boarded by capsule. ',
          refs.pcs.swift_starblade,
          ', ',
          refs.pcs.cassian_veyl,
          ', and ',
          refs.pcs.devan,
          ' used one entry room; ',
          refs.pcs.auren,
          ' used the other.',
        ],
      ],
    },
    {
      name: 'A fleet at war with itself',
      status: 'closed',
      scene: refs.scenes.taking_back_a_battle_cruiser,
      events: [
        refs.events.n2_e220,
        refs.events.n2_e222,
        refs.events.n2_e223,
        refs.events.n2_e224,
        refs.events.n2_e225,
        refs.events.n2_e227,
        refs.events.n2_e228,
        refs.events.n2_e229,
        refs.events.n2_e231,
      ],
    },
    {
      name: 'Whose cruiser now?',
      status: 'closed',
      scene: refs.scenes.garran_comes_for_the_cruiser,
      events: [refs.events.n2_e230],
    },
    {
      name: 'A debt and a word of advice',
      status: 'closed',
      scene: refs.scenes.onana_sends_the_party_on,
      events: [refs.events.n2_e232],
    },
    {
      name: 'The rest of the reward',
      hook: [
        [
          refs.npcs.onana_tempest,
          ' says ',
          refs.npcs.light_13th_marshal,
          ' will give the party the rest of their reward when they reach him. What does he have for them?',
        ],
      ],
      npcs: [refs.npcs.onana_tempest],
      scene: refs.scenes.questions_for_light,
      events: [refs.events.n2_e232],
    },
    {
      name: 'The exodus',
      hook: [
        [
          'Everyone who can is fleeing the sky islands, and ',
          refs.vehicles.the_flying_whale,
          ' is dangerously full. How close does the party dare to come?',
        ],
      ],
      scene: refs.scenes.leaving_the_sky_islands,
      events: [refs.events.n2_e233],
    },
    {
      name: 'A heading for Rustmoor',
      hook: [
        [
          refs.npcs.crowy,
          ' tells the party the nearest guildhall is in ',
          refs.locations.rustmoor,
          '. Do they go there to reach ',
          refs.npcs.light_13th_marshal,
          '?',
        ],
      ],
      scene: refs.scenes.crowy_catches_up,
      events: [refs.events.n2_e232],
    },
    {
      name: 'The purge on the sky islands',
      hook: [
        [
          refs.npcs.onana_tempest,
          ' ordered a purge across the sky islands. What will the party find if they return?',
        ],
      ],
      scene: refs.scenes.the_sky_islands_at_war,
      events: [refs.events.n2_e231, refs.events.n2_e233],
    },
  ],
})
