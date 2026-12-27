import { refs } from '#/data/generated/refs.ts'
import { create as createScene } from '#/definitions/scene.ts'

export default createScene({
  name: 'Leaving the sky islands',
  location: refs.locations.little_purple_decks,
  alternateLocations: [
    refs.locations.skynet_airship_shipyard,
    refs.locations.the_flying_whale,
    refs.locations.nimbus_harbour,
  ],
  npcs: [refs.npcs.sylvia, refs.npcs.hollin_slowbough, refs.npcs.tempest_soldier, refs.npcs.esia],
  setup: [
    [
      'Opens the next session, straight after ',
      refs.events.n2_e233,
      ' and before ',
      refs.scenes.crowy_catches_up,
      '. The purge has turned into an exodus: everyone who can get off the islands is going.',
    ],
    [
      'Settled: people flee ',
      refs.locations.nimbus,
      ' and the other islands, ',
      refs.vehicles.the_flying_whale,
      ' has left and is crowded, going near her is dangerous because people may try to board ',
      refs.vehicles.little_purple,
      ', and ',
      refs.npcs.esia,
      ' has been executed. Why is in her motivations: read those first.',
    ],
    [
      'Everything else is a draft: how she is found, the distances, the numbers and the wording of every line. Say them in your own words.',
    ],
  ],
  beats: [
    {
      title: 'The islands from the air',
      lines: [
        {
          say: [
            [
              'Behind you, ',
              refs.locations.nimbus,
              ' is still smoking. Everything that can fly is leaving: ferries, fishing skiffs, a cargo barge with people sitting on the crates. On the quays, the people who found no place just stand there. Lines of grey uniforms move from door to door towards them.',
            ],
          ],
        },
      ],
    },
    {
      title: 'The shipyard',
      lines: [
        {
          do: [
            [
              'Their course takes them past ',
              refs.locations.skynet_airship_shipyard,
              ', where ',
              refs.vehicles.little_purple,
              ' was built.',
            ],
          ],
        },
        {
          say: [
            [
              'You know this slip. Your ship was built on it. A woman hangs from the loading crane above it: red hair, leaves still in it. There is a board around her neck. Below her stands an old holly ent, perfectly still, and the soldiers are walking around him.',
            ],
          ],
        },
        {
          note: [
            [
              'She is ',
              refs.npcs.esia,
              ', and she was guilty. The party has every reason to think she was one more innocent. Let them, until they read the board or ask.',
            ],
            [
              refs.pcs.auren,
              ' worked for her. Give his player a moment, and let him decide whether anything about her ever seemed odd.',
            ],
          ],
        },
      ],
      outcomes: [
        {
          icon: 'gi/GiMagnifyingGlass',
          when: [['They use a spyglass, or fly closer.']],
          response: [['The board says: TRAITOR. SHE SERVED THE EYELESS HAND.']],
        },
        {
          icon: 'gi/GiConversation',
          when: [['They ask a soldier what she did.']],
          response: [
            [
              '“She was the Hand’s. They threw her out of the royal military yard, and she never forgave it. She wanted the family dead.”',
            ],
          ],
          followUps: [
            {
              icon: 'gi/GiSurprised',
              when: [['They think of the two favors they owed her.']],
              response: [
                [
                  'Let them work it out: the favors were going to be Tempests. The soldiers do not know about the favors, unless the party tells them.',
                ],
              ],
            },
          ],
        },
        {
          icon: 'gi/GiShipBow',
          when: [['They land.']],
          response: [
            [
              'They can, but the yard is full of soldiers, and people on the quay start running for the ship. ',
              refs.npcs.hollin_slowbough,
              ' did not know whom she served. He asks for one thing: “Esia… Esia. Yes. Help me… take her down.”',
            ],
          ],
          followUps: [
            {
              icon: 'gi/GiHand',
              when: [['They help him.']],
              response: [
                [
                  'The soldiers grumble, but a word about ',
                  refs.vehicles.ride_the_lightning,
                  ' is enough to be left alone. He carries her into the yard himself.',
                ],
              ],
            },
          ],
        },
        {
          icon: 'gi/GiFeatheredWing',
          when: [['They fly on.']],
          response: [
            [refs.npcs.hollin_slowbough, ' slowly lifts one branch as the ship he knows goes by.'],
          ],
        },
      ],
    },
    {
      title: 'The Flying Whale',
      lines: [
        {
          say: [
            [
              refs.npcs.sylvia,
              '’s ship climbs out of the smoke, far too low and far too slow. There are people on every deck, on the stairs, on the outside of the rails. Then somebody sees you. An arm goes up, then a hundred. The whole crowd moves to your side of the ship, and she begins to tilt.',
            ],
          ],
        },
        {
          speaker: refs.npcs.sylvia,
          say: [['Keep away! Any closer and they’ll jump, and I can’t stop them!']],
        },
        {
          note: [
            [
              'She means it: she calls it through a speaking trumpet, and it is a warning, not a threat. The people aboard are frightened civilians, not enemies. The danger is how many they are.',
            ],
          ],
        },
      ],
      outcomes: [
        {
          icon: 'gi/GiConversation',
          when: [['They stay at shouting distance, about 100 metres.']],
          response: [
            [
              'They can talk. ',
              refs.npcs.sylvia,
              ' is making for ',
              refs.locations.rustmoor,
              ': “It’s the first place that’ll have us!”',
            ],
          ],
        },
        {
          icon: 'gi/GiRopeCoil',
          when: [['They come within rope distance, about 30 metres.']],
          response: [
            [
              'Hooks and lines come over, and parents hold up children. The lines can be cut. Each one left in place pulls the two ships closer.',
            ],
          ],
        },
        {
          icon: 'gi/GiFalling',
          when: [['They come within jumping distance, about 10 metres.']],
          response: [
            [
              'People jump, and some miss. Those who make it will not leave, and some try for the wheel.',
            ],
          ],
        },
        {
          icon: 'gi/GiLifeBuoy',
          when: [['They take people on.']],
          response: [
            [
              'About twenty is safe. Past that, ',
              refs.vehicles.little_purple,
              ' starts to sink, and the crowd still on the other ship sees that there is room. Whoever they take wants to be set down at the first land.',
            ],
          ],
        },
        {
          icon: 'gi/GiPathDistance',
          when: [['They keep their distance.']],
          response: [
            [
              refs.vehicles.little_purple,
              ' is faster and soon leaves her behind. The shouting carries for a long time.',
            ],
          ],
        },
      ],
    },
  ],
  outcomes: [
    {
      icon: 'gi/GiFeatheredWing',
      when: [['The islands fall away behind them.']],
      response: [['Run ', refs.scenes.crowy_catches_up, '.']],
    },
  ],
})
