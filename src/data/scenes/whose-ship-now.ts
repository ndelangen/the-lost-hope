import { refs } from '#/data/generated/refs.ts'
import { create as createScene } from '#/definitions/scene.ts'

export default createScene({
  name: 'Whose ship now',
  location: refs.locations.ride_the_lightning_main_deck,
  npcs: [refs.npcs.tempest_sailor, refs.npcs.durgan_ashfang],
  setup: [
    [
      'The party holds the helm of ',
      refs.vehicles.ride_the_lightning,
      ' (',
      refs.scenes.the_helm,
      '), and the fight aboard is over. Now they decide what to do with the ship.',
    ],
  ],
  beats: [
    {
      title: 'After the bridge',
      lines: [
        {
          do: [
            [
              'With the Helm taken, the fight is over: drop out of turns. The party has a little time to decide what to do with ',
              refs.vehicles.ride_the_lightning,
              ' before ',
              refs.npcs.captain_garran,
              ' comes for it (',
              refs.scenes.garran_comes_for_the_cruiser,
              ').',
            ],
            [
              'The enemies still aboard leave the moment the party controls the ship: every ',
              refs.npcs.cloaked_snatcher,
              ' left on ',
              refs.locations.ride_the_lightning_gun_deck,
              ' runs for the escape pod there and ejects.',
            ],
          ],
        },
        {
          do: [
            [
              'The two ',
              refs.npcs.tempest_sailor,
              's at the wheel are free now, and the party can talk to them. They are loyal to ',
              refs.npcs.onana_tempest,
              ' and say out loud whose ship this is: hers.',
            ],
            [
              refs.pcs.swift_starblade,
              ' will most likely want to seize the ship. Whether the party lets him is up to the table. If he tries, he has to win the sailors over or take the wheel from them; they know how to fly her, and the party does not.',
            ],
          ],
        },
        {
          note: [
            [
              'The ',
              refs.npcs.tempest_soldier,
              's the party left tied up in the barracks can turn up in this argument, or later in ',
              refs.scenes.garran_comes_for_the_cruiser,
              ', and they are loyal to ',
              refs.npcs.onana_tempest,
              ' too.',
            ],
          ],
        },
        {
          note: [
            [
              'If ',
              refs.npcs.durgan_ashfang,
              ' survived and turned, he can leave in one of the escape pods: the start of his way home (see his background).',
            ],
          ],
        },
        {
          note: [
            [
              'A suggestion for the clock: the loyal fleet, with ',
              refs.vehicles.master_of_puppets,
              ', is closing in. That gives them a few minutes to decide, not a whole evening.',
            ],
            [
              'If ',
              refs.pcs.swift_starblade,
              ' pushes to seize the ship, let one of ',
              refs.npcs.silas_wren,
              '’s lines come back to him: a crew of his own. The party can wonder whose idea it really is.',
            ],
            [
              'Both ways forward are already prepared. If they hand the ship over, run ',
              refs.scenes.onana_sends_the_party_on,
              '. If they keep it, ',
              refs.npcs.onana_tempest,
              ' sends ',
              refs.vehicles.little_purple,
              ' to ',
              refs.locations.fajanet,
              ' with ',
              refs.beasts.wolfie,
              ', ',
              refs.npcs.crowy,
              ' and a letter (',
              refs.scenes.questions_for_light,
              ').',
            ],
            [
              'If they steal the ship, the ',
              refs.organizations.tempest_family,
              ' crew still aboard, the two ',
              refs.npcs.tempest_sailor,
              's and any ',
              refs.npcs.tempest_soldier,
              's, can leave in the escape pods too.',
            ],
          ],
        },
      ],
    },
  ],
  aboard: refs.vehicles.ride_the_lightning,
})
