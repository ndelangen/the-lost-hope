import { refs } from '#/data/generated/refs.ts'
import { create as createScene } from '#/definitions/scene.ts'

export default createScene({
  name: 'Boozy asks Cassian about the dead',
  illustrations: ['/assets/scenes/boozy-asks-cassian-about-the-dead.webp'],
  location: refs.locations.little_purple_decks,
  setup: [
    [
      'Only if the party took the ex-navy men along when it left ',
      refs.locations.rustmoor,
      ' (',
      refs.scenes.the_bard_s_new_song,
      '). Run it on the voyage out, once ',
      refs.npcs.jake_kinner,
      ' has seen or heard about ',
      refs.pcs.cassian_veyl,
      ' in a fight, so that asking him about the dead does not come out of nowhere.',
    ],
    [
      'The point of the scene is the first sign of the gift in the background of ',
      refs.pcs.cassian_veyl,
      '. Nobody at the table needs to understand it yet. It pays off once the party learns how ',
      refs.npcs.the_father,
      ' works.',
    ],
  ],
  npcs: [refs.npcs.jake_kinner, refs.npcs.hagel_boos],
  beats: [
    {
      title: 'Night watch',
      lines: [
        {
          do: [
            [
              'Night on deck. ',
              refs.npcs.jake_kinner,
              ' sits by the rail and reads his logbook aloud, louder than he knows, being half deaf. The entry is about his brother, and it stops short.',
            ],
          ],
        },
        {
          note: [
            [
              'How his brother died is not in the log, and ',
              refs.npcs.jake_kinner,
              ' once heard a false promise about him from ',
              refs.pcs.cassian_veyl,
              ': see the background of ',
              refs.npcs.jake_kinner,
              '. He half-recognises Cassian and keeps squinting at him. He cannot place him, and does not say so.',
            ],
          ],
        },
        {
          note: [
            [
              'When ',
              refs.npcs.jake_kinner,
              ' is squinting at him, have ',
              refs.pcs.cassian_veyl,
              ' roll a DC 15 Intelligence (History) check.',
            ],
          ],
        },
      ],
      outcomes: [
        {
          icon: 'gi/GiDoubleFaceMask',
          when: [['The check succeeds.']],
          response: [
            [
              'Tell ',
              refs.pcs.cassian_veyl,
              '’s player privately: years ago he told this man’s family that a brother would come home safe from sea.',
            ],
          ],
        },
        {
          icon: 'gi/GiShrug',
          when: [['The check fails.']],
          response: [
            ['Just a face he feels he should know, like a hundred others from those years.'],
          ],
        },
      ],
    },
    {
      title: 'Can you talk to the dead?',
      lines: [
        {
          say: [
            [
              'I saw what you do in a fight. Whatever talks to you, it isn’t from around here. Can you talk to the dead? Can you ask my brother if it hurt?',
            ],
          ],
          speaker: refs.npcs.jake_kinner,
        },
        {
          note: [
            [
              'Leave the answer to ',
              refs.pcs.cassian_veyl,
              '’s player. Comforting the grieving is what he used to do for money, and the other players do not know that.',
            ],
          ],
        },
      ],
      outcomes: [
        {
          icon: 'gi/GiConversation',
          when: [
            [
              refs.pcs.cassian_veyl,
              ' comforts him, with or without a show of reaching the dead: something like “he didn’t suffer”.',
            ],
          ],
          response: [
            [
              refs.npcs.jake_kinner,
              ' says nothing for a while, then writes in his logbook. Write down the exact words ',
              refs.pcs.cassian_veyl,
              ' used: they are what comes back in the next beat.',
            ],
          ],
        },
        {
          icon: 'gi/GiShrug',
          when: [[refs.pcs.cassian_veyl, ' tells him the truth: he cannot reach the dead.']],
          response: [
            [
              refs.npcs.jake_kinner,
              ' grunts and goes back to his log. The gift does not show tonight. Hold the next beat for another time he is comforted.',
            ],
          ],
        },
      ],
    },
    {
      title: 'Boos knows that coast',
      lines: [
        {
          note: [
            [
              'Play this any time on the voyage when ',
              refs.npcs.hagel_boos,
              ' sees the stone ',
              refs.pcs.cassian_veyl,
              ' carries. It does not need the rest of the scene.',
            ],
          ],
        },
        {
          do: [
            [
              refs.npcs.hagel_boos,
              ' turns the stone over in his fingers, frowns, and traces the pale lines with a thumbnail.',
            ],
          ],
        },
        {
          say: [['That’s no scratch. That’s a coastline. I’ve sailed it.']],
          speaker: refs.npcs.hagel_boos,
        },
        {
          note: [
            [
              'The truth about the stone is in the background of ',
              refs.pcs.cassian_veyl,
              '. Which coast it is has not been decided: let ',
              refs.npcs.hagel_boos,
              ' name it once it is, or have him check his logbook and promise to find the name.',
            ],
          ],
        },
      ],
    },
    {
      title: 'Boozy remembers',
      lines: [
        {
          note: [
            ['Play this a few days later, or as the ex-navy men leave the ship at the next port.'],
          ],
        },
        {
          do: [
            [
              refs.npcs.jake_kinner,
              ' reads his logbook aloud again. The entry about his brother now ends with ',
              refs.pcs.cassian_veyl,
              '’s words, in ',
              refs.npcs.jake_kinner,
              '’s own hand, as something he remembers: “I was there. He didn’t suffer.”',
            ],
          ],
        },
        {
          note: [
            [
              refs.npcs.jake_kinner,
              ' was not there, and he believes it completely. He is calmer for it and thanks nobody. Do not explain it, and do not point at it.',
            ],
          ],
        },
      ],
    },
  ],
})
