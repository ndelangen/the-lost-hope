import { refs as libraryRefs } from '#/data/generated/library-refs.ts'
import { refs } from '#/data/generated/refs.ts'
import { create as createScene } from '#/definitions/scene.ts'

export default createScene({
  name: 'The working folk of the Caves',
  location: refs.locations.the_caves_of_steel,
  alternateLocations: [
    refs.locations.the_mending_floor,
    refs.locations.wort_s_brewhouse,
    refs.locations.the_weaving_room,
    refs.locations.the_quiet_rooms,
    refs.locations.the_mold_farms,
    refs.locations.the_caves_of_steel_generator_room,
    refs.locations.the_grand_hall,
    refs.locations.the_abyss,
    refs.locations.the_caves_of_steel_holding_area,
  ],
  npcs: [
    refs.npcs.caves_of_steel_fisher,
    refs.npcs.rukka,
    refs.npcs.wort,
    refs.npcs.yarra,
    refs.npcs.ossa,
    refs.npcs.ubby,
    refs.npcs.kettil,
    refs.npcs.carrow,
    refs.npcs.tarrow,
    refs.npcs.lissel,
    refs.npcs.jorry,
    refs.npcs.nessa,
    refs.npcs.dobb,
    refs.npcs.old_brack,
  ],
  setup: [
    [
      'A small optional scene for any quiet moment in ',
      refs.locations.the_caves_of_steel,
      ': before the feast of ',
      refs.scenes.welcomed_like_royalty,
      ', or in the morning before ',
      refs.scenes.we_hope_you_ll_be_back,
      '. Use it when the players go looking for someone: a smith, a tailor, a healer.',
    ],
    [
      'You do not need all of it. Two or three visits of about five minutes each is plenty for one night. Skip straight to the person they ask for, and drop the rest.',
    ],
  ],
  beats: [
    {
      title: 'Asking around',
      lines: [
        {
          speaker: refs.npcs.caves_of_steel_fisher,
          say: [
            [
              'Buy? What’s buy? If you need it mended, you go to the mender. Come on, I’ll walk you!',
            ],
          ],
        },
        {
          note: [
            [
              'Everyone here has a trade, and everyone takes what they need. There are no shops, prices or wages, and coin is a curiosity. Pearls are for games and gifts.',
            ],
            [
              'A guest gets help for free. Each person below is dying to have one thing from a guest, so let them ask for it. If the party gives it, they get the better thanks. If not, they still get the help.',
            ],
          ],
        },
      ],
    },
    {
      title: 'The mender',
      onlyIf: [['They want something repaired, or ask for a smith.']],
      lines: [
        {
          do: [
            [
              refs.npcs.rukka,
              ' takes the broken thing out of their hands before they finish the sentence, and turns it over under a lamp.',
            ],
          ],
        },
        {
          speaker: refs.npcs.rukka,
          say: [['Who did this to you, then? Not you. I’m talking to the sword.']],
        },
        {
          note: [
            ['Her help: anything that is not magical is as good as new by morning.'],
            [
              'What she would like: to take one thing from outside apart, and put it back together.',
            ],
          ],
        },
      ],
      outcomes: [
        {
          icon: 'gi/GiShakingHands',
          when: [['They let her, or ', refs.pcs.auren, ' works beside her for the evening.']],
          response: [
            [
              'She gives them a ',
              libraryRefs.equipment.grappling_hook,
              ' made from an old harpoon, and 50 feet of ',
              libraryRefs.equipment.rope,
              '. With ',
              refs.pcs.auren,
              ' she talks shop, and he hears that the steel is getting thinner.',
            ],
          ],
        },
        {
          icon: 'gi/GiCancel',
          when: [['They want a magic item repaired.']],
          response: [
            [
              'She has never held one. She looks at it for a long time and hands it back with both hands.',
            ],
          ],
        },
      ],
    },
    {
      title: 'The brewer',
      onlyIf: [['They ask about the drink, or want something to take along.']],
      lines: [
        {
          do: [
            [
              refs.npcs.wort,
              ' has the cups poured before they are through the door. He leans in and watches them swallow.',
            ],
          ],
        },
        { speaker: refs.npcs.wort, say: [['Well? No, don’t be polite. Well, be a bit polite.']] },
        {
          note: [
            [
              'His help: a ',
              refs.items.bottle_of_seaweed_booze,
              ' for everyone, 0.0 if they like.',
            ],
            ['What he would like: to know what drinks are made of up there. He knows seaweed.'],
          ],
        },
      ],
      outcomes: [
        {
          icon: 'gi/GiConversation',
          when: [
            ['They tell him about grapes, honey or grain, or give him something to brew with.'],
          ],
          response: [
            [
              'He writes it on the wall in chalk, and hugs them. Tomorrow at the farewell he presses a small jar on them: the first batch. It is terrible, but in a new way.',
            ],
          ],
        },
        {
          icon: 'gi/GiBeerStein',
          when: [[refs.pcs.devan, ' offers him the ', refs.items.flask_of_never_ending_booze, '.']],
          response: [
            [
              'One sip, and he has to sit down. Go on with ',
              refs.scenes.a_taste_of_devan_s_flask,
              '.',
            ],
          ],
        },
      ],
    },
    {
      title: 'The tailor',
      onlyIf: [['They want clothes, cloth or a cloak mended.']],
      lines: [
        {
          do: [
            [
              refs.npcs.yarra,
              ' is already measuring them by eye. At the next loom ',
              refs.npcs.nessa,
              ' looks up, hoping for something new.',
            ],
          ],
        },
        {
          speaker: refs.npcs.yarra,
          say: [['Arms up. Hm. You’re dry all the way through. How odd.']],
        },
        {
          note: [
            [
              'Her help: torn clothes mended, or a set of ',
              libraryRefs.equipment.common_clothes,
              ' in homespun seaweed cloth, by morning.',
            ],
            [
              'What she would like: a new pattern. Ask the player to describe or draw something that grows or flies.',
            ],
          ],
        },
      ],
      outcomes: [
        {
          icon: 'gi/GiLaurels',
          when: [['They give her a pattern.']],
          response: [
            [
              'She weaves it into what she makes for them. At the farewell in the morning, a few people in the crowd are already wearing it.',
            ],
          ],
        },
      ],
    },
    {
      title: 'The healer',
      onlyIf: [['They are hurt, want potions, or ask about people who took Dust.']],
      lines: [
        {
          do: [
            [
              refs.npcs.ossa,
              ' sits them on a cot and looks at them quietly until they tell her what is really wrong.',
            ],
          ],
        },
        {
          speaker: refs.npcs.ossa,
          say: [['There. And the other thing? The one you weren’t going to mention.']],
        },
        {
          note: [
            [
              'Her help: she dresses wounds, and gives the party three jars of salve. Rubbing one in is a Bonus Action and gives back 2d4 + 2 hit points, like a Potion of Healing. Three is all she can spare.',
            ],
            [
              'What she would like: anything they know about Arcane Dust and how to help someone who took it.',
            ],
          ],
        },
      ],
      outcomes: [
        {
          icon: 'gi/GiHealing',
          when: [['They ask to see the people in the back room, or offer to help.']],
          response: [
            [
              'A few people sit there, clean and cared for, looking at nothing. One of them says good morning to everyone, every time. The party cannot cure them tonight, but sitting with them and telling them a story means the world to ',
              refs.npcs.ossa,
              '.',
            ],
          ],
        },
      ],
    },
    {
      title: 'The mold grower',
      onlyIf: [['They ask about the food, or want to see where it comes from.']],
      lines: [
        {
          do: [
            [
              refs.npcs.ubby,
              ' walks them along the trays and introduces each one by name. ',
              refs.npcs.dobb,
              ' is watering the same tray for the third time.',
            ],
          ],
        },
        {
          speaker: refs.npcs.ubby,
          say: [
            [
              'This is Marta. Don’t breathe on her, she’s shy. Would you like to try a bit of Gregor?',
            ],
          ],
        },
        {
          note: [
            [
              'His help: food for the road, and a pinch of blue mold that works as ',
              libraryRefs.equipment.antitoxin,
              '.',
            ],
            [
              'What he would like: someone to try all the colours and pick a favourite. Let the players describe the taste.',
            ],
          ],
        },
      ],
      outcomes: [
        {
          icon: 'gi/GiEternalLove',
          when: [['They get talking to ', refs.npcs.dobb, '.']],
          response: [
            [
              'He sighs about ',
              refs.npcs.nessa,
              '. How to help him is in ',
              refs.scenes.welcomed_like_royalty,
              '.',
            ],
          ],
        },
      ],
    },
    {
      title: 'The generator keeper',
      onlyIf: [['They ask about the light, the machines or the barrels.']],
      lines: [
        {
          do: [
            [
              'The room roars and glows. ',
              refs.npcs.kettil,
              ' is counting barrels out loud, and holds up one finger until he is done.',
            ],
          ],
        },
        {
          speaker: refs.npcs.kettil,
          say: [
            [
              'Forty-one. Forty-two. Hello! Lovely, isn’t she? She eats barrels and makes daylight. That’s what you call it, daylight?',
            ],
          ],
        },
        {
          note: [
            ['His help: a tour. ', refs.pcs.auren, ' will love it.'],
            [
              'What he would like: to know what real daylight looks like. He has made the other kind all his life.',
            ],
          ],
        },
      ],
      outcomes: [
        {
          icon: 'gi/GiWoodenCrate',
          when: [['They want some Dust, or try to take a barrel.']],
          response: [
            [
              'He stands in front of it and says no, kindly. If they press him he tells them about his brother. If a barrel goes missing he knows at the next count, and comes to ask for it back. He never fights.',
            ],
          ],
        },
      ],
    },
    {
      title: 'The carver',
      onlyIf: [['They ask about the art, the chair or a keepsake.']],
      lines: [
        {
          do: [
            [
              refs.npcs.carrow,
              ' takes the nearest party member by the chin and turns their face to the light.',
            ],
          ],
        },
        {
          speaker: refs.npcs.carrow,
          say: [
            ['Oh, that nose. We don’t have that nose down here. Sit, sit, it won’t take long.'],
          ],
        },
        {
          note: [
            ['Her help: a small portrait of one of them, carved in shell.'],
            [
              'What she would like: that they sit still and tell her about someone they miss. She carves that person too.',
            ],
          ],
        },
      ],
      outcomes: [
        {
          icon: 'gi/GiMagnifyingGlass',
          when: [['They ask where the mermaid bones come from.']],
          response: [
            [
              'She tells them, cheerfully, and shows them the steel doors. This is a dark moment, so give it a second of silence. ',
              refs.npcs.jorry,
              ' is on the other side.',
            ],
          ],
        },
      ],
    },
    {
      title: 'The chain-walker',
      onlyIf: [['They want to see the outside, or ask what keeps the place down.']],
      lines: [
        {
          do: [
            [
              refs.npcs.tarrow,
              ' climbs out of the pool, streaming water, and grins. Behind her ',
              refs.npcs.old_brack,
              ' covers his eyes.',
            ],
          ],
        },
        {
          speaker: refs.npcs.tarrow,
          say: [
            [
              'Want to see it from the outside? Chew this, hold the rope, and don’t let go. Dad, they’re fine!',
            ],
          ],
        },
        {
          note: [
            [
              'Her help: a swim along one of the chains. Everyone gets a ',
              libraryRefs.magicItems.breathing_reed,
              ', and may keep a spare.',
            ],
            [
              'Ask each swimmer for a Strength (',
              refs.rules.athletics,
              ') check, DC 12, to hold on in the current. On a failure the rope catches them and they are hauled back in, coughing and unhurt.',
            ],
          ],
        },
      ],
      outcomes: [
        {
          icon: 'gi/GiSurprised',
          when: [['They make the swim.']],
          response: [
            [
              'Describe the size of it: a steel moon hanging in black water, a thousand small lights, and a chain as thick as a house going down into nothing.',
            ],
          ],
        },
        {
          icon: 'gi/GiAnchor',
          when: [['They ask how the chains could be broken.']],
          response: [
            [
              'She answers happily and in detail. It has never crossed her mind that anyone would do it.',
            ],
          ],
        },
      ],
    },
    {
      title: 'The teacher',
      onlyIf: [['They meet children, or ask how the laws are learned.']],
      lines: [
        {
          do: [
            [
              'Forty children sit in rows on the floor, and stop being in rows when they see the party. ',
              refs.npcs.lissel,
              ' gives up at once.',
            ],
          ],
        },
        {
          speaker: refs.npcs.lissel,
          say: [['All right! ONE question each! Hands UP! No, Tib, you may not lick the visitor.']],
        },
        {
          note: [
            [
              'The children ask what everyone wants to know. What is a hill? Does rain hurt? Who feeds the birds? Let the players answer.',
            ],
            ['What she would like: a drawing or a map of anywhere on land, to hang on the wall.'],
          ],
        },
      ],
      outcomes: [
        {
          icon: 'gi/GiConversation',
          when: [['They ask the children to show what they learn.']],
          response: [
            [
              'They clap and sing the three laws of ',
              refs.npcs.the_11th_marshal,
              ', every word right, and beam. ',
              refs.npcs.lissel,
              ' claps along.',
            ],
          ],
        },
      ],
    },
    {
      title: 'The tender',
      onlyIf: [['They go looking for the captives, or follow ', refs.npcs.carrow, '’s story.']],
      lines: [
        {
          do: [
            [
              refs.npcs.jorry,
              ' is feeding something with large, clever eyes, and humming to it. He stops when he sees them.',
            ],
          ],
        },
        {
          speaker: refs.npcs.jorry,
          say: [['They’ve been fed. They’ve all been fed. You don’t have to worry about that.']],
        },
        { note: [['What he would like: for someone to ask their names. He knows every one.']] },
      ],
      outcomes: [
        {
          icon: 'gi/GiOpenGate',
          when: [['They free the captives.']],
          response: [
            [
              'He grumbles that it will be a lot of work to catch them again. Then he goes for his supper, and takes a very long time over it before he tells anyone.',
            ],
          ],
        },
      ],
    },
  ],
  outcomes: [
    {
      icon: 'gi/GiShrug',
      when: [['They ask for a trade that is not here.']],
      response: [
        [
          'Say yes: with this many people, somebody does it. Pick a name, give them one odd habit from their work, and one thing they want to know about the world above. A barber who has never cut dry hair. A cobbler who makes shoes nobody wears.',
        ],
      ],
    },
    {
      icon: 'gi/GiTakeMyMoney',
      when: [['They look for magic items or treasure.']],
      response: [
        [
          'Nobody trades in it, but the fishers put up sea treasures when they play. Run ',
          refs.scenes.a_game_of_bubbles,
          '.',
        ],
      ],
    },
    {
      icon: 'gi/GiSecretBook',
      when: [['They want to sell or read books.']],
      response: [['Send them to ', refs.npcs.auntie_sloo, '.']],
    },
    {
      icon: 'gi/GiPointing',
      when: [['They want to handle a harpoon.']],
      response: [['Send them to ', refs.npcs.pell, '.']],
    },
  ],
})
