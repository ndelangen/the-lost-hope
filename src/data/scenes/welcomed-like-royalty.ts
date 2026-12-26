import { refs } from '#/data/generated/refs.ts'
import { create as createScene } from '#/definitions/scene.ts'

export default createScene({
  name: 'Welcomed like royalty',
  location: refs.locations.the_abyss,
  alternateLocations: [refs.locations.the_grand_hall, refs.locations.the_caves_of_steel],
  illustrations: [
    '/assets/locations/the-caves-of-steel-illustration.webp',
    '/assets/locations/the-abyss-illustration.webp',
    '/assets/locations/the-grand-hall-illustration.webp',
  ],
  npcs: [
    refs.npcs.caves_of_steel_fisher,
    refs.npcs.old_brack,
    refs.npcs.auntie_sloo,
    refs.npcs.old_murl,
    refs.npcs.kettil,
    refs.npcs.dobb,
    refs.npcs.nessa,
  ],
  setup: [
    [
      'The party went down with the fleet in ',
      refs.scenes.a_fleet_on_an_empty_sea,
      '. Their airship stays behind on the surface: the only way into ',
      refs.locations.the_caves_of_steel,
      ' is underwater, aboard a ',
      refs.vehicles.caves_of_steel_subship,
      '.',
    ],
    [
      'The tone is upbeat but oppressed. The people have very, very little, but they live as happily as they can, welcome the party warmly, and should come across as innocent bystanders.',
    ],
  ],
  beats: [
    {
      title: 'Up through the Abyss',
      illustrations: [
        '/assets/locations/the-caves-of-steel-illustration.webp',
        '/assets/locations/the-abyss-illustration.webp',
      ],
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
      ],
    },
    {
      title: 'A feast in the Grand Hall',
      illustrations: ['/assets/locations/the-grand-hall-illustration.webp'],
      lines: [
        {
          do: [
            [
              'Inside the cave of steel, people crowd in to see the strangers. There is a feast in the Grand Hall, and it is very unappetizing: fish, mold and seaweed. Everyone wants a story: who are they, where are they from, what is happening in the world?',
            ],
            [
              'Every guest is poured a cup from a ',
              refs.items.bottle_of_seaweed_booze,
              ', or from a 0.0 one if they prefer. It is what there is.',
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
            [
              'Let the meal run, then run ',
              refs.scenes.stories_on_the_stage,
              ': that is the point of the visit.',
            ],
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
        {
          speaker: refs.npcs.kettil,
          say: [
            [
              'Did you know there was a Great War up there? Dwarves and elves. We had a crew of dwarves here once who were in it. Four of them, about like you lot! One steered, one aimed, one mended, and one fed the machine. Same job as me!',
            ],
            [
              'The elves had magic. Lovely stuff, they said. But magic gets tired and has to lie down. The dwarves had machines, tall as this hall, and a machine never gets tired. She only gets hungry.',
            ],
            [
              'And oh, they were hungry! They ate the fuel for breakfast, the fuel for dinner, and they stamped their feet for more. One day without the fuel, and the biggest machine in the world just sits down. So they fed her and fed her, and she walked right over everything, and the dwarves won!',
            ],
            [
              'I showed them our generator. They looked in at the glitter and went all quiet. “That’s it,” they said. “That’s the fuel.” The very same!',
            ],
          ],
        },
        {
          note: [
            [
              'What the players should take from it: the dwarves won the Second Great War using machines, and the machines need the fuel, which is Arcane Dust.',
            ],
            [
              'It is a true story from past guests, embellished to make it better. The size, the stamping, the tired magic and the single day are the Caves’ own additions.',
            ],
          ],
        },
      ],
      outcomes: [
        {
          icon: 'gi/GiBeerStein',
          when: [[refs.pcs.devan, ' pulls out his ', refs.items.flask_of_never_ending_booze, '.']],
          response: [['Run ', refs.scenes.a_taste_of_devan_s_flask, '.']],
        },
        {
          icon: 'gi/GiPathDistance',
          when: [['They go looking for a smith, a tailor, a healer or anyone else with a trade.']],
          response: [['Run ', refs.scenes.the_working_folk_of_the_caves, '.']],
        },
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
          icon: 'gi/GiConversation',
          when: [['Someone asks what happened to the elves, or where the fuel comes from.']],
          response: [
            ['The elves? “They lost. They didn’t talk about that bit.”'],
            ['The fuel? “The sky! You saw it.” That is all anyone here knows.'],
          ],
        },
        {
          icon: 'gi/GiPrisoner',
          when: [['Someone asks whether they fought in the war themselves.']],
          response: [
            [
              'The benches go quiet. Someone puts down their cup. Then somebody passes the fish, asks the party for another story, and the talk starts up again. Nobody answers in the hall.',
            ],
            [
              'They did fight, at sea, because the master ordered it. It hurts too much to talk about, so they repress it. Play it short: the contrast with how badly they want everyone else’s stories does the work.',
            ],
          ],
        },
        {
          icon: 'gi/GiConversation',
          when: [
            ['They take one of the oldest aside and gently try to get them to talk about the war.'],
          ],
          response: [
            [
              'A DC 15 Charisma (',
              refs.rules.persuasion,
              ') check, away from the crowd. Give advantage if the character first tells about someone they lost themselves. Pushing, threatening or trying it in front of the hall does not work.',
            ],
            [
              'On a success, quietly, and only once: “The master said go, so we went. I saw land. It was green. I never set foot on it. You only get one shot out of a friend, and I had a lot of friends.”',
            ],
            [
              'On a failure they pat the character’s hand and ask if they have eaten. Either way, by the next cup they are cheerful again and want to hear a story.',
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
  ],
})
