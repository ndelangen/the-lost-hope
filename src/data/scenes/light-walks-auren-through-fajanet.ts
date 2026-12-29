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
  npcs: [refs.npcs.light_13th_marshal, refs.npcs.hex, refs.npcs.throne_figure_in_jim_s_vision],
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
      ' for only a few hours, and whatever happens, he is back before the party wakes.',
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
      ' has learned what he once was: a man put into a body of metal, by a maker who is now dead. He does not know what he is now, and he lets the shadow come within a hair of him to find out. He never lets it have him.',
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
              'Nothing in this scene can kill ',
              refs.pcs.auren,
              '. ',
              refs.npcs.light_13th_marshal,
              ' always gets to him in time. Do not tell his player that: let the night feel deadly.',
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
              'Keep, even when short on time. The price he names after he saves him tonight hangs on this.',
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
              ': to become more human again. The player may turn it down, and if he does, that is the conflict. The first thing that has to go is the perfect memory, which is the price he names tonight once he has saved him.',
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
              ', compelling him the way the runes on his core once did. Then comes the first flash.',
            ],
          ],
        },
        {
          say: [
            [
              'You are standing in the park. You are also standing nowhere. No ground, no sky, no sound. Both are true at once.',
            ],
            ['In the dark, something turns to look at you.'],
          ],
        },
        { speaker: refs.npcs.throne_figure_in_jim_s_vision, say: [['There you are.']] },
        {
          do: [
            [
              'He is only in the park again. The ',
              refs.items.dagger_of_the_zodiac_signs,
              ' in his arm is ice cold.',
            ],
          ],
        },
        {
          note: [
            [
              'This is the Shadow itself. The ',
              refs.items.dagger_of_the_zodiac_signs,
              ' is not alive: it reaches for the strongest power in the night, and the Shadow uses that pull to get to him. Only ',
              refs.pcs.auren,
              ' sees and hears it. It is threatening and persuasive at once, and it wants one thing: a step into the material world.',
            ],
          ],
        },
        { do: [['Shadowy tentacles slide down the empty street. The second flash is longer.']] },
        {
          say: [['The park is still there, thin as paper. The dark is not. It is very close now.']],
        },
        {
          speaker: refs.npcs.throne_figure_in_jim_s_vision,
          say: [
            [
              'I have waited outside your world since before it had a name. I am done waiting. I want feet to stand on it. I want hands to close around it.',
            ],
            [
              'You know what it is to be used. I would not have to force you. I can wait until there is nobody left to call for. Or you can say yes.',
            ],
            ['Be my vehicle of destruction.'],
          ],
        },
        {
          note: [
            [
              'The hints that saying yes is a terrible idea: it says outright that it wants destruction, and it offers ',
              refs.pcs.auren,
              ' what ',
              refs.npcs.magister_orrin_valdrek,
              ' did to him, a body that somebody else aims.',
            ],
            [
              'The other players are listening and do not know his backstory, so the line only hints at it. His own player will understand.',
            ],
          ],
        },
        {
          note: [
            [
              'Watch how big his fear is. Surprise and fear that fit the danger are what a being that did not know would show; fear far beyond it is the second tell. ',
              refs.npcs.light_13th_marshal,
              ' cannot see the flashes, so do not count fear of those against him.',
            ],
          ],
        },
      ],
    },
    {
      title: 'The arm reaches out',
      lines: [
        {
          say: [
            [
              'The tentacles come for you. Your arm rises to meet them, palm open, fingers spread. You are not doing this.',
            ],
            ['They slow down. They know it.'],
          ],
        },
        { do: [['Stop talking and ask him: “What do you do?”']] },
      ],
      outcomes: [
        {
          icon: 'gi/GiRun',
          when: [
            [
              refs.pcs.auren,
              ' calls for ',
              refs.npcs.light_13th_marshal,
              ', asks to come inside, or runs for a door.',
            ],
          ],
          response: [
            [
              'The arm still reaches back towards the dark. ',
              refs.npcs.light_13th_marshal,
              ' has heard him, and trusts him the more for it.',
            ],
          ],
        },
        {
          icon: 'gi/GiSunrise',
          when: [[refs.pcs.auren, ' fights the arm.']],
          response: [
            [
              'He makes a ',
              refs.rules.wis,
              ' ',
              refs.rules.saving_throw,
              ' (DC 15) to hold it back, and adds his wizard level to the roll: the stronger a wizard he is, the more the dagger wants to stay with him. On a success he drags the arm back to his side, and the tentacles lunge after it. On a fail it keeps reaching. Either way ',
              refs.npcs.light_13th_marshal,
              ' sees him fight it, and that counts for him.',
            ],
          ],
        },
        {
          icon: 'gi/GiDoubleFaceMask',
          when: [[refs.pcs.auren, ' says yes, or lets it happen.']],
          response: [
            [
              'The arm stretches out gladly. ',
              refs.npcs.light_13th_marshal,
              ' stops it all the same, but he saw it, and he will not ask ',
              refs.pcs.auren,
              ' about the perfect memory: he takes it (see the price below).',
            ],
          ],
        },
      ],
    },
    {
      title: 'One millimetre short',
      lines: [
        {
          note: [
            [
              'This happens whatever ',
              refs.pcs.auren,
              ' did. ',
              refs.npcs.light_13th_marshal,
              ' was watching all along.',
            ],
          ],
        },
        {
          say: [
            ['A tentacle uncurls to meet your hand. An arm’s length. A finger’s width. A hair.'],
            [
              'And then there is a carpet under your feet, and lamplight, and the smell of ink. Your arm is still reaching, for nothing.',
            ],
          ],
        },
        {
          do: [
            [
              'With the tentacle one millimetre from his hand, ',
              refs.npcs.light_13th_marshal,
              ' has ported him inside, into his office in the ',
              refs.locations.fajanet_guildhall,
              '. Behind ',
              refs.pcs.auren,
              ' he closes a door that was not there.',
            ],
          ],
        },
        { speaker: refs.npcs.light_13th_marshal, say: [['That was not you reaching.']] },
        {
          note: [
            [
              'He says it looking at the arm. He has seen what the ',
              refs.items.dagger_of_the_zodiac_signs,
              ' reaches for, and what answered it. He explains nothing tonight: that waits for ',
              refs.scenes.questions_for_light,
              '.',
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
          ' has a perfect memory, by his own answer or by the tells in his answers.',
        ],
      ],
      lines: [
        {
          note: [
            [
              refs.npcs.light_13th_marshal,
              ' names his price now that ',
              refs.pcs.auren,
              ' is safe: the perfect memory must be disabled. Nothing ',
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
              'On a fail, or if he said yes to the dark, ',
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
              '’s mind in a loop and holds him for a moment. ',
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
              ' refuses the price, ',
              refs.npcs.light_13th_marshal,
              ' does not argue. He puts down his pen. Roll for initiative: see the duel below.',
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
              'Everything he already remembers stays. What the save decides is who switches the recording off: ',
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
            ['The wording is a draft: it gives the vibe and is not finished yet.'],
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
          ],
        },
      ],
    },
    {
      title: 'The duel over his memory',
      onlyIf: [[refs.pcs.auren, ' refuses to give up his perfect memory.']],
      fight: {
        opponents: [{ creature: refs.npcs.light_13th_marshal }],
        tactics: [
          [
            refs.npcs.light_13th_marshal,
            ' fights at full strength. This is not a fair fight and is not meant to be: by refusing, ',
            refs.pcs.auren,
            ' has sealed his fate, and he will most likely be down within two rounds.',
          ],
          [
            'At 0 ',
            refs.rules.hit_points,
            ' he does not make death saves. ',
            refs.npcs.light_13th_marshal,
            ' wants the memory, not a corpse: he catches him and it is over. ',
            refs.pcs.auren,
            ' can also give in at any moment.',
          ],
          [
            'The room is full of paper, and every sheet is somebody. When a blast such as Thunderwave would hit the shelves, ',
            refs.npcs.light_13th_marshal,
            ' throws himself in front of them and makes only one attack on his next turn.',
          ],
        ],
      },
      lines: [
        {
          speaker: refs.npcs.light_13th_marshal,
          say: [['I had hoped you would choose it yourself.']],
        },
        { speaker: refs.npcs.light_13th_marshal, say: [['Mind the papers.']] },
        {
          note: [
            [
              'The papers are a hint ',
              refs.pcs.auren,
              ' can use, and a question for him: they clearly matter more to ',
              refs.npcs.light_13th_marshal,
              ' than he does himself. He does not explain why.',
            ],
          ],
        },
        {
          note: [
            [
              'Give the player one honest warning before the first roll: “He is a marshal. You do not think you can win this. Do you still want to fight him?”',
            ],
          ],
        },
      ],
      outcomes: [
        {
          icon: 'gi/GiFalling',
          when: [[refs.pcs.auren, ' drops, or gives in.']],
          response: [
            [
              refs.npcs.light_13th_marshal,
              ' spares him. He catches ',
              refs.pcs.auren,
              ', gives him all his ',
              refs.rules.hit_points,
              ' back, and looks older for it. Then he sits down on the floor beside him and asks once more:',
            ],
            ['“I could have taken it just now. I would still rather you gave it. Will you?”'],
          ],
          followUps: [
            {
              icon: 'gi/GiShakingHands',
              when: [[refs.pcs.auren, ' gives it up himself.']],
              response: [
                [
                  'No roll this time. He reaches into his own core and switches the perfect recording off. It was his own choice after all, and ',
                  refs.npcs.light_13th_marshal,
                  ' trusts him the more for it.',
                ],
              ],
            },
            {
              icon: 'gi/GiCrossMark',
              when: [[refs.pcs.auren, ' still refuses.']],
              response: [
                [
                  '“Then I am sorry. Everything I tell you is a lie.” ',
                  refs.npcs.light_13th_marshal,
                  ' switches it off for him. Everything he already remembers stays, but the conflict between them starts here.',
                ],
              ],
            },
          ],
        },
        {
          icon: 'gi/GiLaurels',
          when: [
            [
              'Against all odds, ',
              refs.pcs.auren,
              ' brings ',
              refs.npcs.light_13th_marshal,
              ' down.',
            ],
          ],
          response: [
            [
              refs.npcs.light_13th_marshal,
              ' yields before the last blow, out of breath. “Then we are not finished, you and I.” ',
              refs.pcs.auren,
              ' keeps the perfect memory, and ',
              refs.npcs.light_13th_marshal,
              ' does not trust him with it. The conflict between them starts here.',
            ],
          ],
        },
      ],
    },
    {
      title: 'Back before dawn',
      lines: [
        {
          note: [
            ['However the night went, ', refs.npcs.light_13th_marshal, ' still answers nothing.'],
          ],
        },
        {
          do: [
            [
              refs.npcs.light_13th_marshal,
              ' sends him back through the booth of the ',
              refs.locations.fajanet_guildhall,
              '. Nightfall in ',
              refs.locations.fajanet,
              ' is dawn in ',
              refs.locations.rustmoor,
              ': ',
              refs.pcs.auren,
              ' steps out before the others wake, and is with the party for their second day there.',
            ],
          ],
        },
        {
          note: [
            [
              refs.pcs.auren,
              ' has passed the walk. Now ',
              refs.npcs.light_13th_marshal,
              ' will answer, once the party comes to ask: ',
              refs.scenes.questions_for_light,
              '.',
            ],
          ],
        },
        {
          note: [
            [
              'The fear he showed still counts. If it came too early or too big, ',
              refs.npcs.light_13th_marshal,
              ' has noted it.',
            ],
          ],
        },
      ],
    },
  ],
})
