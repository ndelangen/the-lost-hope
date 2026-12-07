import { refs as libraryRefs } from '#/data/generated/library-refs.ts'
import { refs } from '#/data/generated/refs.ts'
import { create as createScene } from '#/definitions/scene.ts'

export default createScene({
  name: 'A game of Bubbles',
  location: refs.locations.the_grand_hall,
  alternateLocations: [refs.locations.the_caves_of_steel],
  npcs: [refs.npcs.caves_of_steel_fisher],
  setup: [
    [
      'A small optional scene for any time during the visit to ',
      refs.locations.the_caves_of_steel,
      ', between the other scenes. It fits well after ',
      refs.scenes.stories_on_the_stage,
      ', when the fishers have heard what the party carries and why it matters.',
    ],
    [
      'The tone is upbeat but oppressed. The people have very, very little, but they live as happily as they can, and they want the party at their table.',
    ],
  ],
  beats: [
    {
      title: 'Dice on the balcony',
      lines: [
        {
          do: [
            [
              'A small group of fishers sit round a low table on one of the balconies. Shells rattle on the table, and onlookers trade pearls on who will win. They spot the party, and every one of them waves them over.',
            ],
          ],
        },
        {
          speaker: refs.npcs.caves_of_steel_fisher,
          say: [
            [
              'Come, sit, sit! Who’ll take me on at Bubbles? I’ll teach you. Put up something of yours, something with a story. Beat me and you can have my best treasure!',
            ],
          ],
        },
        {
          note: [
            [
              'Play ',
              refs.games.bubbles,
              ', one guest against one fisher at a time. Settle the stakes before the shells come out: something the guest would miss, against the prize they pick if they win. That is a DM token, or one sea treasure: ',
              libraryRefs.magicItems.cap_of_water_breathing_dungeon_master_s_guide_2024,
              ', ',
              libraryRefs.magicItems.cloak_of_the_manta_ray,
              ', ',
              libraryRefs.magicItems.ring_of_the_dolphin,
              ' or ',
              libraryRefs.magicItems.clarifying_goggles,
              '.',
            ],
          ],
        },
      ],
      outcomes: [
        {
          icon: 'gi/GiShakingHands',
          when: [['The party wants to play together, against all the fishers at once.']],
          response: [
            [
              'The fishers laugh: Bubbles is one against one. Anyone may stand behind a player and whisper, but there are only two shells on the table.',
            ],
          ],
        },
        {
          icon: 'gi/GiTakeMyMoney',
          when: [['A guest loses their stake.']],
          response: [
            [
              'The fisher takes it gently and thanks them warmly. The keepsake is passed round the balcony and admired, its story told again, and the fisher keeps it for good.',
            ],
          ],
        },
      ],
    },
  ],
})
