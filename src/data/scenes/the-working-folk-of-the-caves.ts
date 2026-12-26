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
    [
      'Play everyone as happy. They like their work and each other, and nobody complains, competes or hints at trouble. Let the players notice what is wrong by themselves.',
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
          say: [
            [
              'Oh, you poor thing, we’ll have you right by breakfast! Not you, dear. I’m talking to the sword.',
            ],
          ],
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
              ' made from an old harpoon, and a ',
              libraryRefs.equipment.rope,
              '. With ',
              refs.pcs.auren,
              ' she talks shop until the lamps go down, and tells everyone at breakfast about her new friend.',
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
              ' has the cups poured before they are through the door. The whole room raises a cup with them.',
            ],
          ],
        },
        {
          speaker: refs.npcs.wort,
          say: [
            [
              'There! Best drink in the world, that. What do you have at home? Almost as good, I bet!',
            ],
          ],
        },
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
              ' is already measuring them by eye. The weavers are singing. At the next loom ',
              refs.npcs.nessa,
              ' waves.',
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
              ' sits them on a cot, looks them over and presses a warm cup into their hands.',
            ],
          ],
        },
        {
          speaker: refs.npcs.ossa,
          say: [
            [
              'There we are. You’ve come such a long way! Have you eaten? Did you sleep? Show me where it hurts.',
            ],
          ],
        },
        {
          note: [
            [
              'Her help: she dresses wounds, and gives the party three jars of salve. Rubbing one in is a Bonus Action and gives back 2d4 + 2 hit points, like a Potion of Healing. Three is all she can spare.',
            ],
            [
              'What she would like: to hear what people do up there when they are ill. She writes down every remedy, silly ones too.',
            ],
          ],
        },
      ],
      outcomes: [
        {
          icon: 'gi/GiHealing',
          when: [['They ask about the people in the back room.']],
          response: [
            [
              'A few people sit there, clean and cared for, a little far away. A neighbour is telling them about the feast and makes room on the bench. ',
              refs.npcs.ossa,
              ' says they tried the Dust and went a bit quiet, so now people come to them instead.',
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
              'He is off to ask ',
              refs.npcs.nessa,
              ' again tonight, and is sure this is the one. How to help him is in ',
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
              'He laughs and says that is for the machine, not for people: it makes you go quiet, and then you miss supper. If a barrel goes missing he notices at the next count, and comes to ask if anyone has seen it.',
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
              'What she would like: that they sit still and tell her about someone they love. She carves that person too.',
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
              'She tells them, as cheerfully as everything else, and shows them the steel doors. Say it lightly and move on. The horror is for the players, never for her. ',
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
              ' climbs out of the pool, streaming water, and grins. ',
              refs.npcs.old_brack,
              ' hands her a towel and mops up after her, beaming.',
            ],
          ],
        },
        {
          speaker: refs.npcs.tarrow,
          say: [
            [
              'Want to see it from the outside? Chew this, hold the rope, and don’t let go. Dad’ll keep supper warm!',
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
              ' laughs and lets them.',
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
              ' is feeding something with large, clever eyes, and humming to it. He waves them over.',
            ],
          ],
        },
        {
          speaker: refs.npcs.jorry,
          say: [
            [
              'Come and say hello! This one likes the back of her neck scratched. She’s for the master, you know. Isn’t she lucky?',
            ],
          ],
        },
        {
          note: [
            [
              'What he would like: a new song to hum to them. The captives themselves do not share his good mood.',
            ],
          ],
        },
      ],
      outcomes: [
        {
          icon: 'gi/GiOpenGate',
          when: [['They free the captives.']],
          response: [
            [
              'He is a bit put out, because now they have to be caught all over again. Then he shrugs and asks if the party is coming to supper.',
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
