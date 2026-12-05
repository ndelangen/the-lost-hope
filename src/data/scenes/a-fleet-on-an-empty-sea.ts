import { refs as libraryRefs } from '#/data/generated/library-refs.ts'
import { refs } from '#/data/generated/refs.ts'
import { create as createScene } from '#/definitions/scene.ts'

export default createScene({
  name: 'A fleet on an empty sea',
  location: refs.locations.the_marshal_s_waters,
  alternateLocations: [refs.locations.the_caves_of_steel],
  illustrations: [
    '/assets/scenes/a-fleet-on-an-empty-sea.webp',
    '/assets/locations/the-caves-of-steel-illustration.webp',
    '/assets/locations/the-abyss-illustration.webp',
    '/assets/locations/the-grand-hall-illustration.webp',
    '/assets/scenes/a-fleet-on-an-empty-sea-subship.webp',
    '/assets/scenes/a-fleet-on-an-empty-sea-devan-on-stage.webp',
    '/assets/scenes/a-fleet-on-an-empty-sea-pearls.webp',
  ],
  npcs: [
    refs.npcs.caves_of_steel_fisher,
    refs.npcs.skipper_gubb,
    refs.npcs.auntie_sloo,
    refs.npcs.dobb,
    refs.npcs.nessa,
    refs.npcs.old_brack,
  ],
  setup: [
    [
      'The party is in their airship over a giant ocean with no land in sight. This is their first contact with ',
      refs.locations.the_caves_of_steel,
      ' and the people of ',
      refs.npcs.the_11th_marshal,
      '.',
    ],
    [
      'The tone is upbeat but oppressed. The people have very, very little, but they live as happily as they can, welcome the party warmly, and should come across as innocent bystanders.',
    ],
    [
      'Its real job is to get the players telling their characters’ stories, backgrounds included: the people pay for every story they hear.',
    ],
    [
      'This is what happens next once the party leaves the sky islands, however they leave. Usually that is aboard ',
      refs.vehicles.little_purple,
      ', or aboard ',
      refs.vehicles.ride_the_lightning,
      ' if they ran off with her: dusk, bearings lost, and the ship drifts out over open sea. If they leave some other way, they still end up flying over this ocean.',
    ],
    [
      'Play it as a short visit, about one session: the welcome, the feast, the stories and the catch. The party leaves with the puzzle of the laws unsolved and a reason to come back.',
    ],
    [
      'The party may spend one night, then must leave: the next night is the full moon, when the master comes. They fly on that morning and reach ',
      refs.locations.rustmoor,
      ' as the full moon rises, so they miss the master’s visit.',
    ],
  ],
  beats: [
    {
      title: 'Strange ships below',
      illustrations: ['/assets/scenes/a-fleet-on-an-empty-sea.webp'],
      lines: [
        {
          do: [
            [
              'Nothing but water, for hours. Then a fishing fleet on the surface: riveted iron hulls, working decks, no masts. Some of them sit low in the water, as if they could go under.',
            ],
            [
              'Above the fleet, the air tears open: a portal hangs in the sky. Barrels tumble out of it, one after another, and splash down among the ships. Then the portal closes.',
            ],
            [
              'The fishers cheer and haul the barrels in. Then they see the airship, wave flags and their arms, and shout up at it.',
            ],
          ],
        },
        {
          speaker: refs.npcs.caves_of_steel_fisher,
          say: [['Dust day! And visitors! Come down! Come meet us! We’re friendly!']],
        },
        {
          note: [
            [
              'The barrels are a delivery of Arcane Dust for ',
              refs.locations.the_caves_of_steel,
              '. This is the hook: after the question of ',
              refs.npcs.onana_tempest,
              ' about Arcane Dust, the players should want a closer look. It works even when the crystal of ',
              refs.vehicles.little_purple,
              ' is fully charged.',
            ],
            [
              refs.npcs.light_13th_marshal,
              ' sends the barrels: he supplies Arcane Dust to the marshals and to no one else. The portal is one of his: only he can establish portals. Nobody comes through it and no ship drops the barrels, so there is nothing to chase.',
            ],
          ],
        },
      ],
      outcomes: [
        {
          icon: 'gi/GiAirZigzag',
          when: [['They fly at the portal, or try to go through it.']],
          response: [
            [
              'It snaps shut before they reach it, and the sky is empty again. Below, the fishers are still waving.',
            ],
          ],
        },
        {
          icon: 'gi/GiConversation',
          when: [['They ask the fishers about the barrels.']],
          response: [
            [
              '“It’s the fuel for the machines, the subships and the powerplant. Otherwise we’d be without heat, light and fish!”',
            ],
            ['“We get a delivery every two weeks or so.”'],
          ],
          followUps: [
            {
              icon: 'gi/GiPointing',
              when: [['They ask where it comes from.']],
              response: [['“We don’t know, the master arranged this.”']],
            },
            {
              icon: 'gi/GiStandingPotion',
              when: [['They ask whether the people ever use it as a drug.']],
              response: [['“No, that’s forbidden by the master.”']],
              followUps: [
                {
                  icon: 'gi/GiConversation',
                  when: [['They press the point.']],
                  response: [
                    [
                      '“Of course some have tried it, but we actually like being connected. People who take it retreat from society, and sometimes lose their memories, or have them twisted.”',
                    ],
                  ],
                },
              ],
            },
          ],
        },
        {
          icon: 'gi/GiShipBow',
          when: [['They choose to land.']],
          response: [['Play on.']],
        },
        {
          icon: 'gi/GiFalling',
          when: [['They fly on past the fleet anyway.']],
          response: [
            [
              'The magical crystal of ',
              refs.vehicles.little_purple,
              ' overheats, or whatever drives the ship they are on breaks down. They have to set down on the water to let it cool, right beside the fleet.',
            ],
          ],
        },
      ],
    },
    {
      title: 'Alongside the fleet',
      illustrations: ['/assets/scenes/a-fleet-on-an-empty-sea-subship.webp'],
      lines: [
        {
          speaker: refs.npcs.caves_of_steel_fisher,
          say: [
            ['Visitors! From the outside?'],
            [
              'Come down with us, come home with us! There will be a feast. We want to hear everything.',
            ],
          ],
        },
        {
          speaker: refs.npcs.skipper_gubb,
          say: [
            [
              'Welcome aboard! Meet my crew: every one of them family. Come on, we’ll show you the harpoons!',
            ],
          ],
        },
        {
          speaker: refs.npcs.caves_of_steel_fisher,
          say: [
            [
              'Something huge went over yesterday, north, in the clouds. Bigger than any whale. Sadly it didn’t stop to tell stories.',
            ],
          ],
        },
        {
          note: [
            [
              'Say it whether or not the party is chasing the flying fortress: it keeps ',
              refs.pcs.jim,
              ' in view. Asked, the fishers point the way it went.',
            ],
          ],
        },
        {
          note: [
            [
              'Their welcome is sincere. Every ship here is a ',
              refs.vehicles.caves_of_steel_subship,
              ', and the only way into the Caves is underwater, so the airship has to stay behind.',
            ],
          ],
        },
        {
          do: [
            [
              'Among the fish in the nets is something that is not a fish: a sentient sea creature, alive, bound, and looking straight at the party.',
            ],
          ],
        },
        {
          note: [
            [
              'Besides their own food, the fleet hunts sentient creatures to feed to ',
              refs.npcs.the_11th_marshal,
              '. They cannot help it: it is an order.',
            ],
          ],
        },
      ],
      outcomes: [
        {
          icon: 'gi/GiOpenGate',
          when: [['They set the catch free.']],
          response: [
            [
              'The fishers are annoyed, but they do not fight the party over it, and they still invite them down. They know it is only a setback: once the party is gone, they will catch more.',
            ],
          ],
        },
      ],
    },
    {
      title: 'Harpoon fishing',
      lines: [
        {
          do: [
            [
              'The crew gladly shows the party how the harpoons of their ',
              refs.vehicles.caves_of_steel_subship,
              ' work, and lets anyone who wants have a go.',
            ],
          ],
        },
        {
          speaker: refs.npcs.pell,
          say: [
            [
              'Watch this! Now you try: feet wide, eye on the fish, and let it fly. I’ll show you as many times as you like!',
            ],
          ],
        },
        {
          note: [
            ['Each player who wants to takes a turn, in three checks.'],
            [
              'First a Wisdom (',
              refs.rules.perception,
              ') check, DC 12, to recognise that the target is a sentient creature. On a success they may switch to something that is not.',
            ],
            [
              'Then a Strength (',
              refs.rules.athletics,
              ') check, DC 13, to hit it, and a Strength check, DC 12, to reel it in.',
            ],
            ['Everything caught goes into the hold. Sentient catch pleads for its life.'],
          ],
        },
      ],
      outcomes: [
        {
          icon: 'gi/GiMagnifyingGlass',
          when: [['Someone asks to see the other machine fired.']],
          response: [
            [
              'The crew finds the very idea of a demonstration preposterous. ',
              refs.pcs.auren,
              ' can study it all he likes, but he cannot work out how it functions.',
            ],
          ],
        },
      ],
    },
    {
      title: 'Welcomed like royalty',
      illustrations: [
        '/assets/locations/the-caves-of-steel-illustration.webp',
        '/assets/locations/the-abyss-illustration.webp',
        '/assets/locations/the-grand-hall-illustration.webp',
      ],
      onlyIf: [['The party goes down with the fleet.']],
      lines: [
        {
          say: [
            [
              'The subship sinks into darkness, then a ring of light opens beneath you and you rise into a vast shaft of riveted steel. Dock after dock slides past, lamps glinting off wet iron ships. You break the surface in a pool at the bottom of an enormous cylinder of balconies, ring above ring, too high to count, every rail lined with pale faces and large dark eyes. The air is warm and wet and smells of fish. Somewhere below, a machine hums steadily. There is no sky here, only lamps.',
            ],
          ],
        },
        {
          speaker: refs.npcs.old_brack,
          say: [
            [
              'Welcome, welcome! Mind the edge now. This is where the master comes in! Lovely, isn’t it? Don’t lean over, there’s a dear.',
            ],
          ],
        },
        {
          note: [
            [
              refs.npcs.old_brack,
              ' keeps the pool where the subships surface. He waves them in, keeps the rim spotless, and says this with real pride and no fear at all: to him it is just the front door.',
            ],
          ],
        },
        {
          do: [
            [
              'Inside the cave of steel, people crowd in to see the strangers. There is a feast in the Grand Hall, and it is very unappetizing: fish, mold and seaweed. Everyone wants a story: who are they, where are they from, what is happening in the world?',
            ],
          ],
        },
        {
          note: [
            [
              'The people have no contact with the outside and know nothing of it. They cannot get enough of stories about anything at all, and they pay in valuables for every one. They want to buy books too, any books the party will sell: ',
              refs.npcs.auntie_sloo,
              ' does the buying.',
            ],
            ['Let the meal run, then play the stage: that is the point of the scene.'],
          ],
        },
        {
          speaker: refs.npcs.caves_of_steel_fisher,
          say: [
            [
              'Every full moon the master visits us! We catch as many different kinds as we can for it. We try to catch ’em all!',
            ],
          ],
        },
        {
          note: [
            [
              'They say it cheerfully, the way you would talk about the weather: it is just how life is. The last line is a Pokémon nod, for fun.',
            ],
          ],
        },
        {
          speaker: refs.npcs.old_murl,
          say: [
            ['We’re all caught in the great net of life and connectedness, you know.'],
            [
              'Every person is a knot in it. Pull one knot hard enough and it slips loose. And a knot that slips loose isn’t a knot any more, just a bit of string, drifting.',
            ],
            [
              'But there are those who would see the net destroyed and us all released into infinity.',
            ],
            [
              'We’re fishers, ourselves, so we’re pretty comfortable with nets. Infinity seems like it might be a lonely place.',
            ],
          ],
        },
        {
          note: [['Murl’s hint about Arcane Dust, from a proven unreliable source.']],
        },
      ],
      outcomes: [
        {
          icon: 'gi/GiMagnifyingGlass',
          when: [
            ['They find, or ask about, the ', refs.locations.the_caves_of_steel_holding_area, '.'],
          ],
          response: [
            [
              'More sentient catch is held there, waiting for ',
              refs.npcs.the_11th_marshal,
              '. Freeing it gets the same answer as at the fleet: annoyance, never a fight.',
            ],
          ],
        },
        {
          icon: 'gi/GiPrisoner',
          when: [['Someone asks whether they would wish to leave.']],
          response: [
            [
              'They go silent. Not awkward, not afraid: silent, mid-breath, until the subject changes. They cannot imagine taking any action to leave.',
            ],
          ],
        },
        {
          icon: 'gi/GiConversation',
          when: [['Someone asks about the Marshal, or about the laws.']],
          response: [
            [
              'They recite the three laws of ',
              refs.npcs.the_11th_marshal,
              ' word for word, in the first person, like children reciting a lesson. They strongly advise the party never to go looking for the Marshal.',
            ],
            [
              'They call it “master”, out loud and often. Make sure ',
              refs.pcs.auren,
              '’s player hears it: his backstory calls his maker his master, and it sets up Light’s question in ',
              refs.scenes.light_walks_auren_through_fajanet,
              ' about freeing those who serve evil masters unwillingly.',
            ],
          ],
        },
        {
          icon: 'gi/GiPuzzle',
          when: [['They try to take someone with them.']],
          response: [
            [
              'The third law stops anyone who knowingly tries to leave. A clever plan may get around it: judge by what the person does and what they know.',
            ],
          ],
        },
        {
          icon: 'gi/GiEternalLove',
          when: [['They notice, or ask about, ', refs.npcs.dobb, ' and ', refs.npcs.nessa, '.']],
          response: [
            [
              'An optional extra: do not bring it up, but let the party take it on if they want. ',
              refs.npcs.dobb,
              ' has asked ',
              refs.npcs.nessa,
              ' to marry him a hundred times, and she always says no: “You don’t have the imagination I want.” New ideas for stories are what the Caves crave.',
            ],
            [
              'If the party tells him a few small stories and tells him to mix things up a bit, he tries again with something new, and she says yes. The hall cheers.',
            ],
          ],
        },
      ],
    },
    {
      title: 'On the stage',
      illustrations: [
        '/assets/scenes/a-fleet-on-an-empty-sea-devan-on-stage.webp',
        '/assets/scenes/a-fleet-on-an-empty-sea-pearls.webp',
      ],
      onlyIf: [['The party goes down with the fleet.']],
      lines: [
        {
          do: [
            [
              'After the meal, the hall goes quiet. On a stage stands one luxurious chair, super comfortable, made of mermaid bones, mermaid leather and mermaid hair: super intricate, sublime artwork.',
            ],
            [
              'One by one, each party member is asked to come up and sit in it, and tell their story.',
            ],
            [
              'The entire cave is listening, every one of its people, in complete silence, captivated by the story.',
            ],
          ],
        },
        {
          speaker: refs.npcs.caves_of_steel_fisher,
          say: [
            [
              'Tell us about you! Where did you grow up? What troubled you? Where are you now in life, and what do you want to do with the rest of it?',
            ],
            ['And it has to be real, mind! Your true story, nothing made up. We can always tell.'],
          ],
        },
        {
          note: [
            [
              'They have been shut in here for centuries. They never get news except from travellers, and travellers are very few, so every story is a treasure to them. They listen to every word.',
            ],
            [
              'Ask for background stories most of all: childhood, troubles, where the character is in life, and what they want from the rest of it. Let each player have the stage to themselves, and give the quiet ones time.',
            ],
            [
              'The people keep pressing for real stories, true ones, not tall tales. That is the hidden aim: the characters tell their true backstories, and the rest of the party hears them too, often for the first time. If a story sounds made up, the crowd calls out for the true one.',
            ],
            [
              'When a player tells a real, character-defining story, that character gains a level. A short anecdote earns pearls, not the level.',
            ],
            ['What the party tells them is all the people will ever have of the outside.'],
            ['Keep time, and rate each story as it is told.'],
          ],
        },
        {
          speaker: refs.npcs.auntie_sloo,
          say: [
            [
              'And remember, dears: the whole cave votes! Whoever tells the truest story, the one we love best, wins the special prize.',
            ],
          ],
        },
        {
          note: [
            [
              'Say this before the first story, so the players know it is a popularity contest and play to the crowd.',
            ],
            [
              'To run the vote, score each story from 1 to 10 as it is told: how true and personal it was, how much it moved the table, how much it showed the character. When everyone has told theirs, the cave cheers for each storyteller in turn, loudest for the highest score. On a tie, each tied player rolls a d20 and the highest roll gets the loudest cheer.',
            ],
          ],
        },
        {
          do: [
            [
              refs.npcs.auntie_sloo,
              ' writes every story into her big book as it is told. Then each party member gets a sack of pearls from her, as thanks for their wonderful story. The better the story, the more pearls: up to 20 for a perfect one. Each is a ',
              libraryRefs.equipment.pearl,
              '.',
            ],
            [
              'Then the cave cheers for its favourite storyteller, and the winner gets the special prize from ',
              refs.npcs.auntie_sloo,
              ': 10 extra pearls on top of their sack.',
            ],
          ],
        },
      ],
    },
    {
      title: 'We hope you’ll be back',
      lines: [
        {
          do: [
            ['The next morning, after their one night, the people gather to see the party off.'],
          ],
        },
        {
          speaker: refs.npcs.caves_of_steel_fisher,
          say: [
            [
              'It will be a full moon tonight. The master will come, and will eat you if you stay. You better not stay.',
            ],
            ['Please send more storytellers! We hope you’ll be back!'],
          ],
        },
        {
          do: [['They wave the party goodbye and disappear beneath the surface.']],
        },
      ],
    },
  ],
  outcomes: [
    {
      icon: 'gi/GiWalk',
      when: [['They want to stay another night.']],
      response: [
        [
          'The people will not have it. They usher the party to the subships and make them leave: “Not during full moons, then the master comes to eat!”',
        ],
      ],
    },
    {
      icon: 'gi/GiFeatheredWing',
      when: [['They leave the Caves and fly on.']],
      response: [
        [
          'With their bearings back, they reach ',
          refs.locations.rustmoor,
          ' in the evening. Run ',
          refs.scenes.bob_returns_cassian_s_ring,
          '.',
        ],
      ],
    },
  ],
})
