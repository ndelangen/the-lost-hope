import { refs } from '#/data/generated/refs.ts'
import { create as createScene } from '#/definitions/scene.ts'

export default createScene({
  name: 'Light walks Auren through Fajanet',
  location: refs.locations.fajanet,
  illustrations: [
    '/assets/scenes/light-walks-auren-through-fajanet.webp',
    '/assets/scenes/light-walks-auren-through-fajanet-night.webp',
  ],
  handouts: ['still_alive'],
  alternateLocations: [
    refs.locations.rare_animal_dealer_s_premises,
    refs.locations.fajanet_guildhall,
  ],
  npcs: [refs.npcs.light_13th_marshal, refs.npcs.hex],
  setup: [
    [
      'Before he answers anything, ',
      refs.npcs.light_13th_marshal,
      ' wishes to speak to ',
      refs.pcs.auren,
      ' alone, and he does the asking. He has ',
      refs.npcs.hex,
      ' fetch him in the night after ',
      refs.scenes.four_stomps_under_the_moon,
      ', while the others sleep, and opens the booth of the ',
      refs.locations.rustmoor_guildhall,
      ' for one person. That puts ',
      refs.pcs.auren,
      ' in ',
      refs.locations.fajanet,
      ' in person, where it is afternoon, and cuts him off from the party. He takes him out into the city instead of staying in his paper-filled office.',
    ],
    [
      'The rest of the party is asleep in ',
      refs.locations.rustmoor,
      ', so this is a scene for one player while the others watch. He is in ',
      refs.locations.fajanet,
      ' for only a few hours, and whatever happens, if he lives he is back before the party wakes.',
    ],
    [
      'Give the other players something to do at the table meanwhile: the “Still Alive” sheet that ',
      refs.npcs.tobin_reedwhistle,
      ' gave them in ',
      refs.scenes.the_bard_s_new_song,
      ', with his request to sleep on it. Let them work on decrypting the message ',
      refs.pcs.jim,
      ' hid in it. Their characters are asleep, so this is them turning it over in the night: whatever the players work out, the characters bring to breakfast with ',
      refs.npcs.tobin_reedwhistle,
      ' the next morning.',
    ],
    [
      'What ',
      refs.npcs.light_13th_marshal,
      ' is really doing: he suspects ',
      refs.pcs.auren,
      ' is a spy, or something else. A very old construct turned up out of nowhere with records of ',
      refs.organizations.the_eyeless_hand,
      ' (',
      refs.events.n2_e218,
      ') and attached himself to his adventurers. ',
      refs.npcs.light_13th_marshal,
      ' has learned what he once was: a man put into a body of metal, by a maker who is now dead. He does not know what he is now, and he is willing to let the shadow take him to find out.',
    ],
    [
      'The walk comes after the party has been to ',
      refs.locations.the_caves_of_steel,
      ' and has found the guildhall still under construction. Some of his questions are there to let the player say what he wants for ',
      refs.pcs.auren,
      '. Give those room, and build on the answers.',
    ],
  ],
  beats: [
    {
      title: 'Before the session',
      lines: [
        {
          do: [
            [
              'Ask ',
              refs.pcs.auren,
              '’s player privately: is there anything ',
              refs.pcs.auren,
              ' has not told anyone? His backstory is his, so whether he is hiding something is his answer, and the bluff becomes real on both sides of the screen.',
            ],
          ],
        },
        {
          note: [
            [
              'Warn ',
              refs.pcs.auren,
              '’s player beforehand: if he takes the wrong actions in this scene, his character risks permanent death. Do not say how.',
            ],
            [
              'A lot has to go wrong for him to die: he has to refuse ',
              refs.npcs.light_13th_marshal,
              '’s price and then win the save against him, or never ask to be saved and lose the night.',
            ],
          ],
        },
        {
          note: [
            [
              refs.pcs.auren,
              '’s player is the campaign’s previous DM, who created ',
              refs.locations.fajanet,
              '. This walk lets him admire his own city. He also remembers what happens there at night (',
              refs.events.n2_e007,
              ').',
            ],
          ],
        },
      ],
    },
    {
      title: 'Hex comes for Auren',
      lines: [
        {
          do: [
            [
              'The others are asleep at ',
              refs.locations.the_last_rivet,
              '. ',
              refs.npcs.hex,
              ' comes for ',
              refs.pcs.auren,
              ', who does not sleep, and brings him to the ',
              refs.locations.rustmoor_guildhall,
              '.',
            ],
            [
              'The ',
              refs.locations.rustmoor_guildhall_booth,
              ' is lit: ',
              refs.npcs.light_13th_marshal,
              ' has opened it for one person. ',
              refs.pcs.auren,
              ' steps through, out of the small hours of the night and into the afternoon of ',
              refs.locations.fajanet,
              '.',
            ],
          ],
        },
        {
          note: [
            [
              'The booth carries one person, and nobody can follow him. To him this looks like the induction every recruit gets: a tattoo and a favor.',
            ],
          ],
        },
      ],
    },
    {
      title: 'A stroll through Fajanet',
      lines: [
        {
          speaker: refs.npcs.light_13th_marshal,
          say: [['Shall we have a walk in the park?']],
        },
        {
          say: [
            [
              'The grass is soft and green, the fountain sparkles, the mountain range stands clear in the distance, and rare animals wander the streets. It is such a beautiful place.',
            ],
          ],
        },
        {
          note: [
            [
              'Early on, ask ',
              refs.pcs.auren,
              '’s player where his favourite spot in ',
              refs.locations.fajanet,
              ' is, and have ',
              refs.npcs.light_13th_marshal,
              ' take him there.',
            ],
          ],
        },
        {
          note: [
            [
              'This is a walk, not an interrogation. Between the questions, let them simply walk for a while and enjoy the city. The moments marked “On the walk” carry no test: use as many as the time allows, in any order, and let ',
              refs.pcs.auren,
              '’s player describe what he notices.',
            ],
            [
              refs.npcs.light_13th_marshal,
              ' is enjoying himself, and it should show. He wants the world rid of its troubles so he can rest and enjoy it again, and this afternoon is a taste of that. He seldom gets out of his office.',
            ],
          ],
        },
      ],
    },
    {
      title: 'A one-sided interview',
      lines: [
        {
          note: [
            [
              refs.npcs.light_13th_marshal,
              ' asks and never answers. He turns every question back, or lets it hang. He watches for anything that sounds too informed or too rehearsed.',
            ],
            [
              'This walk is about ',
              refs.npcs.light_13th_marshal,
              ' starting to trust ',
              refs.pcs.auren,
              ', so he reveals extremely little. His answers wait for ',
              refs.scenes.questions_for_light,
              '.',
            ],
            [
              'Keep to the rhythm: a serious question, then a casual one, then a serious one, then a casual one. The casual ones keep him friendly and hard to read.',
            ],
            [
              'Short on time: ask only the questions marked keep. Leave at least one casual question between the serious ones, so he stays friendly and hard to read.',
            ],
          ],
        },
        {
          speaker: refs.npcs.light_13th_marshal,
          say: [['You have a body made of metal and magic. How do you like it?']],
        },
        {
          note: [['Keep, even when short on time.']],
        },
        {
          speaker: refs.npcs.light_13th_marshal,
          say: [['Do you not miss having a human body?']],
        },
        {
          note: [
            [
              'Keep, even when short on time. It sets up his offer at sunset to reclaim his humanity.',
            ],
          ],
        },
        {
          do: [
            [
              'On the walk: goblin grass-keepers are trimming the lawn by hand, blade by blade. One looks up, and ',
              refs.npcs.light_13th_marshal,
              ' greets her by name and asks after her knees. They do not ask who ',
              refs.pcs.auren,
              ' is.',
            ],
          ],
        },
        {
          speaker: refs.npcs.light_13th_marshal,
          say: [
            ['What do you think of the situation the world finds itself in?'],
            ['This ballet of balance: the good and the evil clashing, shifting.'],
            ['And the poison infesting the world. What do you make of it?'],
          ],
        },
        {
          note: [['Skip if short on time.']],
        },
        {
          speaker: refs.npcs.light_13th_marshal,
          say: [['Do you sleep? I never got the hang of it myself.']],
        },
        {
          note: [['Skip if short on time.']],
        },
        {
          do: [
            [
              'On the walk: an avenue of flowering trees, the blossom drifting down onto the path. ',
              refs.npcs.light_13th_marshal,
              ' catches a petal, turns it over in his fingers, and lets it go.',
            ],
          ],
        },
        {
          speaker: refs.npcs.light_13th_marshal,
          say: [
            [
              'The defining characteristic of freedom is that it is respected by others. Do you find you have such freedom?',
            ],
          ],
        },
        {
          speaker: refs.npcs.light_13th_marshal,
          say: [['You think yourself free, Auren, but does the world agree?']],
        },
        {
          speaker: refs.npcs.light_13th_marshal,
          say: [['Will it?']],
        },
        {
          note: [['Skip if short on time, together with the two freedom questions before it.']],
        },
        {
          do: [
            [
              'On the walk: one of the city’s rare animals ambles across the path and stops to look at them. ',
              refs.npcs.light_13th_marshal,
              ' steps aside to let it pass and waits, in no hurry at all, until it has made up its mind.',
            ],
          ],
        },
        {
          speaker: refs.npcs.light_13th_marshal,
          say: [['Can you feel fear?'], ['Do you fear death?']],
        },
        {
          note: [['Keep, even when short on time. Night tests his answer.']],
        },
        {
          note: [
            [
              'Ask these two while the sun is still high, so they sound like curiosity about a construct. Whatever he answers is what sunset will test. He was once awake behind his own eyes without a will of his own, so he may fear losing his will more than death. If so, ',
              refs.npcs.light_13th_marshal,
              ' asks: “Then what do you fear?”',
            ],
          ],
        },
      ],
    },
    {
      title: 'So who will you choose to be?',
      lines: [
        {
          do: [
            [
              'On the walk: they reach the fountain. ',
              refs.npcs.light_13th_marshal,
              ' sits on its edge and watches the water for a long moment without saying anything. “I do not get out often,” he says, and leaves it there.',
            ],
          ],
        },
        {
          speaker: refs.npcs.light_13th_marshal,
          say: [['So who will you choose to be?']],
        },
        {
          note: [
            [
              'Keep, even when short on time. To shorten it, ask only this line and drop the three examples that follow.',
            ],
          ],
        },
        {
          speaker: refs.npcs.light_13th_marshal,
          say: [
            [
              'An avenger? I will have to disappoint you there. I regret to inform you that the best you can do is step on his grave. Is that your wish?',
            ],
          ],
        },
        {
          note: [['He means ', refs.npcs.magister_orrin_valdrek, ', who is dead.']],
        },
        {
          speaker: refs.npcs.light_13th_marshal,
          say: [
            ['A liberator? Freeing those who are oppressed and serve evil masters unwillingly?'],
          ],
        },
        {
          note: [
            [
              'He means the thralls of ',
              refs.npcs.the_11th_marshal,
              ' the party has just seen in ',
              refs.locations.the_caves_of_steel,
              '.',
            ],
          ],
        },
        {
          do: [
            [
              'On the walk: a little stone bridge over a stream so clear that every pebble shows. They stop halfway across, and ',
              refs.npcs.light_13th_marshal,
              ' leans on the rail before he goes on.',
            ],
          ],
        },
        {
          speaker: refs.npcs.light_13th_marshal,
          say: [['An adventurer? A free agent, fighting for whatever cause the day brings?']],
        },
        {
          speaker: refs.npcs.light_13th_marshal,
          say: [
            [
              'What is in your future, Auren? As there likely is so much of it, with a body like yours.',
            ],
          ],
        },
        {
          note: [['Skip if short on time.']],
        },
      ],
    },
    {
      title: 'How much do you remember?',
      lines: [
        {
          do: [
            [
              'On the walk: the afternoon turns golden over the mountains. If they have not been yet, this is where ',
              refs.npcs.light_13th_marshal,
              ' brings ',
              refs.pcs.auren,
              ' to his favourite spot, and they take in the view before he speaks again.',
            ],
          ],
        },
        {
          speaker: refs.npcs.light_13th_marshal,
          say: [
            ['How much do you remember of yesterday?'],
            ['How about last month?'],
            ['How about last year?'],
            ['How about last decade?'],
            ['How about... last century?'],
          ],
        },
        {
          note: [
            [
              'Keep, even when short on time. To shorten it, ask only last year and last century. It must come before the perfect-memory question, or the “no” tell does not work.',
            ],
          ],
        },
        {
          note: [
            [
              'Casual and indirect. Ask them one at a time and let each answer land: they lead up to the next question.',
            ],
          ],
        },
        {
          speaker: refs.npcs.light_13th_marshal,
          say: [['Do you have a perfect memory?']],
        },
        {
          note: [
            [
              'Keep, even when short on time. The price he names when he saves him tonight hangs on this.',
            ],
          ],
        },
        {
          note: [
            [
              'By now his answers to the casual questions have shown how far back he remembers. A “no” after a detailed answer about last century is a tell ',
              refs.npcs.light_13th_marshal,
              ' can act on.',
            ],
          ],
        },
        {
          speaker: refs.npcs.light_13th_marshal,
          say: [['Ah. That will complicate things. By a lot.']],
        },
        {
          note: [
            [
              'He says this if ',
              refs.pcs.auren,
              ' answers yes, or if his answers have given him away. He says it lightly, almost to himself, and then he moves on. He does not explain it until night.',
            ],
          ],
        },
      ],
    },
    {
      title: 'Such a beautiful sunset',
      lines: [
        {
          note: [
            [
              'Until he says he is leaving, ',
              refs.npcs.light_13th_marshal,
              ' never hints at danger. He stays super casual and friendly.',
            ],
          ],
        },
        {
          speaker: refs.npcs.light_13th_marshal,
          say: [['How beautiful a sunset it will soon be.']],
        },
        {
          do: [
            [
              refs.npcs.light_13th_marshal,
              ' excuses himself: he has to get back to important work. He urges ',
              refs.pcs.auren,
              ' to stay and enjoy the sunset for a while.',
            ],
          ],
        },
        {
          note: [
            [
              'The excuse is true, and it is a hint: time he spends talking is time he is not writing. What that costs is in the background of ',
              refs.npcs.light_13th_marshal,
              '. Do not explain it here.',
            ],
          ],
        },
        {
          speaker: refs.npcs.light_13th_marshal,
          say: [['May I offer you a way to reclaim your humanity, perhaps?']],
        },
        {
          note: [
            [
              'At the table: this is the moment to hand the player a physical copy of The Bicentennial Man by Isaac Asimov.',
            ],
            [
              'The offer is the arc he holds out to ',
              refs.pcs.auren,
              ': to become more human again. The player may turn it down, and if he does, that is the conflict. The first thing that has to go is the perfect memory, which is the price he names tonight when he saves him.',
            ],
          ],
        },
        {
          speaker: refs.npcs.light_13th_marshal,
          say: [['Have a nice night-time walk in the park, Auren.']],
        },
        {
          speaker: refs.npcs.light_13th_marshal,
          say: [['Enjoy your walk in the park. Let me know when you’d like to come inside?']],
        },
        {
          note: [
            [
              'A trap. Asking to come inside before the danger is real counts as fear shown too early: a tell that ',
              refs.pcs.auren,
              ' knew what night brings. ',
              refs.npcs.light_13th_marshal,
              ' lets him in, but notes it.',
            ],
          ],
        },
        {
          do: [
            [
              'All around, people board up their homes and close their shutters, staring at ',
              refs.pcs.auren,
              ' in great fear and confusion. The street empties.',
            ],
          ],
        },
        {
          note: [
            [
              refs.npcs.light_13th_marshal,
              ' is out of sight but watching. Nothing is dangerous yet: fear setting in now is the first tell.',
            ],
          ],
        },
      ],
    },
    {
      title: 'Night falls',
      lines: [
        {
          do: [
            [
              'Voices start to whisper to ',
              refs.pcs.auren,
              ', compelling him the way the runes on his core once did. Then shadowy tentacles slide down the empty street.',
            ],
          ],
        },
        {
          note: [
            [
              'Watch how big his fear is. Surprise and fear that fit the danger are what a being that did not know would show; fear far beyond it is the second tell.',
            ],
          ],
        },
        {
          note: [
            [
              refs.npcs.light_13th_marshal,
              ' waits for ',
              refs.pcs.auren,
              ' to want to be saved: to call for him, ask to come inside, or run for a door. When he does, ',
              refs.npcs.light_13th_marshal,
              ' is suddenly there.',
            ],
          ],
        },
      ],
    },
    {
      title: 'The price of being saved',
      onlyIf: [
        [
          refs.pcs.auren,
          ' wants to be saved and has a perfect memory, by his own answer or by the tells in his answers.',
        ],
      ],
      lines: [
        {
          note: [
            [
              refs.npcs.light_13th_marshal,
              ' names his price before he lifts a finger: he saves him, but the perfect memory must be disabled. Nothing ',
              refs.pcs.auren,
              ' already remembers is taken: he only loses the ability to record everything perfectly from now on.',
            ],
          ],
        },
        {
          speaker: refs.npcs.light_13th_marshal,
          say: [
            ['You must understand, ', refs.pcs.auren, '.'],
            [
              'I spend every hour of every day, that I can, recording in an attempt to save what would otherwise be lost.',
            ],
            ['If you have the ability of perfect memory, you must disable it.'],
            [
              'For if that were to fall in the wrong hands, there would be no end to the suffering.',
            ],
            ['Even I am very tempted to put it to use, even against your will, you see.'],
            ['Surely you’ve been here long enough to see the patterns.'],
            ['So this cannot come as a surprise to you.'],
            ['I cannot permit you to exist as such.'],
          ],
        },
        {
          speaker: refs.npcs.light_13th_marshal,
          say: [
            [
              'How much torture and suffering enacted upon you and the rest of the world would it take for you to once again succumb to a master?',
            ],
            ['There’s a price for everything, Auren, even freedom, even life.'],
            ['You may not believe me now, I simply cannot leave this to chance.'],
          ],
        },
        {
          do: [
            [
              'If ',
              refs.pcs.auren,
              ' accepts the price, he makes a DC 15 ',
              refs.rules.wis,
              ' ',
              refs.rules.saving_throw,
              '. On a success he disables the perfect memory himself: he reaches into his own core and switches off the perfect recording, the way ',
              refs.npcs.aeliana,
              ' once broke his runes. ',
              refs.npcs.light_13th_marshal,
              ' only watches, and makes a note of it.',
            ],
            [
              'On a fail, or if he refused the price, ',
              refs.npcs.light_13th_marshal,
              ' does it to him.',
            ],
          ],
        },
        {
          speaker: refs.npcs.light_13th_marshal,
          say: [['Everything I tell you is a lie.']],
        },
        {
          do: [
            [
              'The statement catches ',
              refs.pcs.auren,
              '’s mind in a loop and holds him for a moment. If he refused the price, he first makes a DC 18 ',
              refs.rules.cha,
              ' ',
              refs.rules.saving_throw,
              ' to keep it out. ',
              refs.npcs.light_13th_marshal,
              ' uses the moment to reach into his mind and bring in just enough chaos that from now on he no longer records everything perfectly, so that what he sees next is of no use to ',
              refs.npcs.the_father,
              ', nor to himself.',
            ],
          ],
        },
        {
          do: [
            [
              'If ',
              refs.pcs.auren,
              ' refused the price and wins that ',
              refs.rules.cha,
              ' ',
              refs.rules.saving_throw,
              ', he keeps the perfect recording, and ',
              refs.npcs.light_13th_marshal,
              ' lets go of him. He steps back into the dark and leaves him outside. The shadow takes ',
              refs.pcs.auren,
              ', and he dies.',
            ],
          ],
        },
        {
          note: [
            [
              'It is smoke and mirrors too: ',
              refs.npcs.light_13th_marshal,
              ' has been accused of not telling the whole truth.',
            ],
            [
              'Either way the perfect recording stops, and everything he already remembers stays. What the saves decide is who does it: ',
              refs.pcs.auren,
              ' choosing for himself is the first step toward becoming human by his own hand. The DC 15 is a proposal.',
            ],
            [
              'This is not writing, which only changes people who use Arcane Dust. The paradox is a trick played on the mind directly, so it works whether or not ',
              refs.pcs.auren,
              ' has ever used Dust or carries the guild tattoo.',
            ],
          ],
        },
        {
          note: [
            [
              'He says this as the price of saving him, before he pulls him in. The wording is a draft: it gives the vibe and is not finished yet.',
            ],
            [
              'His reason, which he does not give on the walk: he answers it only if ',
              refs.pcs.auren,
              ' asks in ',
              refs.scenes.questions_for_light,
              '. A perfect memory could do the work of ',
              refs.pcs.jim,
              ' for ',
              refs.npcs.the_father,
              ', and a ',
              refs.pcs.jim,
              ' who can be replaced is killed.',
            ],
            [
              'If ',
              refs.pcs.auren,
              ' refuses, ',
              refs.npcs.light_13th_marshal,
              ' still tries to save him by force. Only if ',
              refs.pcs.auren,
              ' also beats the paradox is he left to the shadow.',
            ],
          ],
        },
      ],
    },
    {
      title: 'Saved, or alone in the dark',
      lines: [
        {
          note: [
            ['However the night went, ', refs.npcs.light_13th_marshal, ' still answers nothing.'],
          ],
        },
      ],
      outcomes: [
        {
          icon: 'gi/GiSurprised',
          when: [[refs.npcs.light_13th_marshal, ' saves ', refs.pcs.auren, '.']],
          response: [
            [
              refs.npcs.light_13th_marshal,
              ' pulls ',
              refs.pcs.auren,
              ' in, and the shadows draw back. He walks him to the ',
              refs.locations.fajanet_guildhall,
              ' and sends him back through the booth.',
            ],
            [
              'Nightfall in ',
              refs.locations.fajanet,
              ' is dawn in ',
              refs.locations.rustmoor,
              ': ',
              refs.pcs.auren,
              ' steps out of the booth before the others wake, and is with the party for their second day there.',
            ],
            [
              refs.pcs.auren,
              ' has passed. Now ',
              refs.npcs.light_13th_marshal,
              ' will answer, once the party comes to ask: ',
              refs.scenes.questions_for_light,
              '.',
            ],
            [
              'The fear he showed still counts. If it came too early or too big, ',
              refs.npcs.light_13th_marshal,
              ' saves him anyway, but he has noted it.',
            ],
          ],
        },
        {
          icon: 'gi/GiShadowGrasp',
          when: [[refs.pcs.auren, ' refused the price and beat the paradox.']],
          response: [
            [
              refs.npcs.light_13th_marshal,
              ' leaves him outside, and the shadow takes him. ',
              refs.pcs.auren,
              ' dies: the shadow kills him and takes him into the ',
              refs.locations.shadow_realm,
              '.',
            ],
          ],
        },
        {
          icon: 'gi/GiDoubleFaceMask',
          when: [[refs.pcs.auren, ' never asks to be saved.']],
          response: [
            [
              refs.npcs.light_13th_marshal,
              ' stays out of sight. ',
              refs.pcs.auren,
              ' makes a ',
              refs.rules.wis,
              ' ',
              refs.rules.saving_throw,
              ' against the voices, and the tentacles come for him. He can still call for help at any moment.',
            ],
          ],
          followUps: [
            {
              icon: 'gi/GiSunrise',
              when: [[refs.pcs.auren, ' holds out on his own: fighting, hiding or resisting.']],
              response: [
                [
                  'He does not have to last the whole night. Once he has held out long enough, ',
                  refs.npcs.light_13th_marshal,
                  ' steps out of the dark as if nothing happened, asks how the walk was, and walks him to the booth.',
                ],
                [
                  'The whole visit lasts only a few hours. ',
                  refs.pcs.auren,
                  ' is back in ',
                  refs.locations.rustmoor,
                  ' before the party wakes.',
                ],
              ],
            },
            {
              icon: 'gi/GiShadowGrasp',
              when: [['The shadow takes ', refs.pcs.auren, '.']],
              response: [
                [
                  refs.pcs.auren,
                  ' has not passed the walk, and he dies: the shadow kills him and takes him into the ',
                  refs.locations.shadow_realm,
                  '.',
                ],
              ],
            },
          ],
        },
      ],
    },
  ],
})
