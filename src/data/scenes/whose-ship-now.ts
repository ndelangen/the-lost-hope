import { refs } from '#/data/generated/refs.ts'
import { create as createScene } from '#/definitions/scene.ts'

export default createScene({
  name: 'Whose ship now',
  location: refs.locations.ride_the_lightning_main_deck,
  npcs: [
    refs.npcs.tempest_sailor,
    refs.npcs.dust_lost_sailor,
    refs.npcs.tempest_soldier,
    refs.npcs.durgan_ashfang,
  ],
  setup: [
    [
      'The party holds the helm of ',
      refs.vehicles.ride_the_lightning,
      ' (',
      refs.scenes.the_helm,
      '), and the fight aboard is over. Now they decide what to do with the ship.',
    ],
    [
      'It runs straight after the last enemy on the bridge falls, for 15 to 25 minutes. The order of the sailors’ three steps is settled. The wording of every line, the speakers and the order inside each beat are a draft: say them in your own words.',
    ],
  ],
  beats: [
    {
      title: 'The guns go quiet',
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
          ],
        },
        {
          say: [
            [
              'The wheel stops fighting you. Somewhere below, the last cannon fires, and then nothing. For the first time since you came aboard you can hear the wind whistling through the broken bridge window, and the deck under your feet settles into a slow, even roll.',
            ],
            [
              'Through the window you see the cruiser that was firing back at you lower its guns. Then the next one does. Signal flags go up along the line of the ',
              refs.organizations.tempest_family,
              ' fleet.',
            ],
          ],
        },
        {
          do: [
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
          note: [
            [
              'This is the breather. Let them heal, loot the bridge and look around before anything else happens. Nobody is coming for them for a few minutes yet.',
            ],
          ],
        },
      ],
    },
    {
      title: 'The Dust-Lost crew, stood still',
      lines: [
        {
          say: [
            [
              'The sailors with silver in their eyes have let their weapons drop. They just stand there, swaying with the ship. One of them is still holding the rope he was hauling an hour ago. The silver glitter sits in their eyes, and those eyes look at nothing.',
            ],
          ],
        },
        {
          speaker: refs.npcs.dust_lost_sailor,
          say: [['…Is it time to reload?'], ['She said to hold. Nobody said to stop holding.']],
        },
        {
          note: [
            [
              'Every ',
              refs.npcs.dust_lost_sailor,
              ' does whatever the last clear voice tells them. “Sit down” works. “Go to the pods” works. That is useful, and a little horrible. Let the players notice it themselves.',
            ],
          ],
        },
      ],
    },
    {
      title: 'The Tempest Sailors',
      lines: [
        {
          do: [
            [
              'The two ',
              refs.npcs.tempest_sailor,
              's at the wheel are free now, and the party can talk to them. They are loyal to ',
              refs.npcs.onana_tempest,
              ' and say out loud whose ship this is: hers. One does the talking: an older deckhand with a burned sleeve.',
            ],
            [
              'It goes in three steps, in this order: thankful, then pleading, then the escape pods.',
            ],
          ],
        },
        {
          speaker: refs.npcs.tempest_sailor,
          say: [
            ['That’s it, then. That’s it. She’s ours again!'],
            ['Thank you. Thank you. I thought we’d die on this ship, doing what that woman said.'],
          ],
        },
        {
          do: [
            [
              'He grabs the nearest hand and shakes it. The other one hugs whoever is closest, then sits down on the deck and laughs. Let it be warm for a moment.',
            ],
          ],
        },
        {
          note: [
            [
              refs.pcs.swift_starblade,
              ' will most likely want to seize the ship. Whether the party lets him is up to the table. If he tries, he has to win the sailors over or take the wheel from them; they know how to fly her, and the party does not.',
            ],
            [
              'If ',
              refs.pcs.swift_starblade,
              ' pushes, let one of ',
              refs.npcs.silas_wren,
              '’s lines come back to him: a crew of his own. The party can wonder whose idea it really is.',
            ],
          ],
        },
      ],
      outcomes: [
        {
          icon: 'gi/GiFlyingFlag',
          when: [
            [
              'The party lets slip, or says outright, that they are keeping the ship. Most likely ',
              refs.pcs.swift_starblade,
              '.',
            ],
          ],
          response: [
            ['The mood drops.'],
            [
              '“…Keeping her? You mean… she’s not going back to Master Onana?” Then, quietly: “Please. Please, give her back. We just want to go home. I’ve got a sister on ',
              refs.locations.nimbus,
              '. I don’t even know if her house is still standing.”',
            ],
            [
              'The other one: “You’re good people. You just saved us. Don’t do this. Turn her round, let the captain come aboard, and we’ll all go home.”',
            ],
            ['No threats and no fighting: just people who want to go home, asking.'],
          ],
          followUps: [
            {
              icon: 'gi/GiShipWheel',
              when: [['They turn back.']],
              response: [
                [
                  'The sailors steer for the loyal fleet. Run ',
                  refs.scenes.garran_comes_for_the_cruiser,
                  ' when he comes.',
                ],
              ],
            },
            {
              icon: 'gi/GiParachute',
              when: [['They still mean to keep her.']],
              response: [
                [
                  'The sailors go quiet, then one gets the idea: “The pods. There are still pods. If you won’t take us home, we’ll take ourselves.” To the other: “But not without the lads in the Barracks. Come on.”',
                ],
                [
                  'They go and free the soldiers themselves (the Barracks, below), then head for the escape pods.',
                ],
              ],
            },
          ],
        },
      ],
    },
    {
      title: 'The soldiers in the Barracks',
      onlyIf: [
        [
          'The party did not free the four ',
          refs.npcs.tempest_soldier,
          's during the fight, and thinks they are dead.',
        ],
      ],
      lines: [
        {
          say: [
            [
              'As you pass the Barracks you hear it: a cough. Then a groan. One of the “bodies” among the bunks is breathing, and now that you look, so are the others. Their hands are tied behind their backs.',
            ],
          ],
        },
        {
          speaker: refs.npcs.tempest_soldier,
          say: [
            ['Water. Please. …Who holds the bridge?'],
            [
              'Then it’s over. Thank the storm. Help me up. The captain will want to know who’s alive.',
            ],
          ],
        },
        {
          note: [
            [
              'The first one cut loose asks, and says the second part when he is told. If the party is keeping the ship, the sailors do the freeing; his first question is the same, and the answer sends the soldiers to the pods with the sailors.',
            ],
            [
              'Four loyal soldiers aboard make stealing the ship harder. Do not solve that for the players. They are exhausted: no threat in a fight unless healed, as in the Barracks of ',
              refs.scenes.taking_back_a_battle_cruiser,
              '.',
            ],
          ],
        },
      ],
      outcomes: [
        {
          icon: 'gi/GiDominoMask',
          when: [['The party hints they might keep the ship.']],
          response: [
            ['“I’ll pretend I didn’t hear that. You saved my life, so I’ll pretend once.”'],
          ],
        },
      ],
    },
    {
      title: 'Durgan',
      onlyIf: [[refs.npcs.durgan_ashfang, ' lived, and turned or stopped fighting.']],
      lines: [
        {
          note: [['He does not remember ', refs.pcs.devan, '. Something in him still reacts.']],
        },
        {
          speaker: refs.npcs.durgan_ashfang,
          say: [
            [
              'I don’t know you. … But I know how you stand. You stand like… like someone I used to stand next to.',
            ],
            ['They told me who to hit. I don’t remember anyone telling me who I am.'],
          ],
        },
        {
          speaker: refs.npcs.durgan_ashfang,
          say: [
            [
              'I want to go home. To my own people, the orcs. I don’t know where that is any more, but I think I’ll know it when I smell it.',
            ],
          ],
        },
        {
          note: [
            [
              'He can leave in one of the escape pods: the start of his way home (see his background). Where home is stays open: he names no place.',
            ],
            [
              'If ',
              refs.pcs.devan,
              ' wants him along instead, talk it through with the player after the session.',
            ],
          ],
        },
      ],
      outcomes: [
        {
          icon: 'gi/GiConversation',
          when: [[refs.pcs.devan, ' uses the old squad call, or a shared memory.']],
          response: [
            [
              'He flinches, then almost smiles. “Again. Say it again.” Nothing comes back. “No. It’s gone. But it was nice for a moment.”',
            ],
          ],
        },
      ],
    },
    {
      title: 'The escape pods',
      lines: [
        {
          do: [
            [
              'The ',
              refs.npcs.cloaked_snatcher,
              's already fled by the pod on the gun deck. The other pods are still there. Whoever climbs into one hears in their mind “Do you wish to eject?”; a yes seals it and drops it, and the pods drift down to the sea.',
            ],
          ],
        },
        {
          note: [
            [
              'Each ',
              refs.npcs.dust_lost_sailor,
              ' sent to the pods goes without a word. If the ship goes back to ',
              refs.npcs.onana_tempest,
              ', his people pick the pods up. If it is stolen, the ',
              refs.organizations.tempest_family,
              ' fleet collects them.',
            ],
          ],
        },
        {
          speaker: refs.npcs.durgan_ashfang,
          say: [['If I meet you again, I hope I know your name by then.']],
        },
        {
          note: [['He says it climbing in, if he goes.']],
        },
      ],
      outcomes: [
        {
          icon: 'gi/GiParachute',
          when: [
            [
              'The party keeps the ship, and the ',
              refs.npcs.tempest_sailor,
              's and the freed soldiers go to the pods (their own idea).',
            ],
          ],
          response: [
            ['A last plea at the hatch: “Last chance. Turn her round?”'],
            [
              'If not, the deckhand is the last one in: “Mind the third crystal coupling. She overheats if you push her past half. Not that you’ll listen.” The pod seals.',
            ],
            [
              'A party that steals the ship ends up alone on a huge ship with no crew. That is a good problem for later.',
            ],
          ],
        },
      ],
    },
    {
      title: 'Garran arrives',
      lines: [
        {
          do: [
            [
              'Run ',
              refs.scenes.garran_comes_for_the_cruiser,
              '. Any freed ',
              refs.npcs.tempest_soldier,
              's still aboard stand on the party’s deck while ',
              refs.npcs.captain_garran,
              ' asks: let that weigh. They are loyal to ',
              refs.npcs.onana_tempest,
              ' too.',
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
              'Both ways forward are already prepared in ',
              refs.scenes.garran_comes_for_the_cruiser,
              '. If they hand the ship over, the handover leads into ',
              refs.scenes.onana_sends_the_party_on,
              '. If they run with it, ',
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
              '), and they fly on into ',
              refs.scenes.a_fleet_on_an_empty_sea,
              '.',
            ],
          ],
        },
      ],
    },
  ],
  aboard: refs.vehicles.ride_the_lightning,
})
