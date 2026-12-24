import { refs } from '#/data/generated/refs.ts'
import { create as createScene } from '#/definitions/scene.ts'

export default createScene({
  name: 'Collins’s challenge',
  illustrations: ['/assets/scenes/collins-s-challenge.webp'],
  location: refs.locations.ride_the_lightning_main_deck,
  npcs: [refs.npcs.sergeant_collins],
  setup: [
    [
      'Aboard ',
      refs.vehicles.ride_the_lightning,
      ', on the way to the bridge (',
      refs.scenes.taking_back_a_battle_cruiser,
      '). ',
      refs.npcs.sergeant_collins,
      ' comes to meet ',
      refs.pcs.devan,
      ' himself, and tells the party where he will be waiting.',
    ],
  ],
  beats: [
    {
      title: 'Collins in the passage',
      lines: [
        {
          do: [
            [
              refs.npcs.sergeant_collins,
              ' is waiting in the passage when the party comes out of the crystal room. If they rested inside, he was already on his way: to him no time has passed. If they skip the crystal room and make a move to open the bridge door, the door opens before they reach it: he stands in it and says his lines there.',
            ],
            [
              'If they start the fight without a ',
              refs.rules.long_rest,
              ', they will most likely lose badly. That is the party’s choice, and they already have a strong sense that the crystal room can buy them time. Leave it to them.',
            ],
            [
              'He comes alone. ',
              refs.npcs.durgan_ashfang,
              ' stays on the bridge, so ',
              refs.pcs.devan,
              ' first sees him there.',
            ],
          ],
        },
        {
          speaker: refs.npcs.sergeant_collins,
          say: [
            ['Devan. I’d know that stance anywhere. I taught it to you. Coward.'],
            [
              'Come meet my hammer, so I may put you out of your disgraceful misery. Not here, in a hole like a rat. Come to the bridge, in front of everyone. I’ll be waiting.',
            ],
            [
              'But don’t dawdle. Every minute you hide, our cannons sink another ship full of your friends. But I guess you know so well how to let friends die, don’t you?',
            ],
            ['So come step through the door, boy. Soldiers don’t crawl.'],
          ],
        },
        {
          do: [
            [
              'Then he turns his back on them and walks off to the Helm. He does not stay to talk: the talk about his memory happens on the bridge.',
            ],
            [
              'If they attack him here, run ',
              refs.scenes.the_helm,
              ' in this passage: ',
              refs.npcs.ilsa_corrow,
              '’s group comes to him.',
            ],
          ],
        },
        {
          note: [
            [
              'This is why the party cannot surprise the bridge: ',
              refs.npcs.sergeant_collins,
              ' told them himself that he is waiting. It also gives ',
              refs.pcs.devan,
              ' his first meeting with him in a quiet room, before the noise of the fight.',
            ],
          ],
        },
      ],
    },
  ],
  aboard: refs.vehicles.ride_the_lightning,
})
