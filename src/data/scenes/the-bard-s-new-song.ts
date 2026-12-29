import { refs as libraryRefs } from '#/data/generated/library-refs.ts'
import { refs } from '#/data/generated/refs.ts'
import { create as createScene } from '#/definitions/scene.ts'

export default createScene({
  name: 'The bard’s new song',
  location: refs.locations.the_last_rivet,
  battleMaps: [refs.locations.the_last_rivet, refs.locations.the_last_rivet_upstairs],
  illustrations: [
    '/assets/scenes/the-bard-s-new-song.webp',
    '/assets/scenes/the-stranger-in-the-corner.webp',
    '/assets/scenes/ilsa-bluffs-in-the-tavern.webp',
    '/assets/scenes/cassian-and-the-blank-page.webp',
  ],
  handouts: ['still_alive'],
  npcs: [
    refs.npcs.tobin_reedwhistle,
    refs.npcs.hagel_boos,
    refs.npcs.flyn_etchersen,
    refs.npcs.jake_kinner,
    refs.npcs.ilsa_corrow,
  ],
  setup: [
    [
      'The full-moon evening the party arrives in ',
      refs.locations.rustmoor,
      ', after ',
      refs.scenes.bob_returns_cassian_s_ring,
      ', while they kill time before the maze at midnight. They end up in ',
      refs.locations.the_last_rivet,
      '. ',
      refs.npcs.tobin_reedwhistle,
      ' is on the small platform by the front door with a new song called “Still Alive”, written last night.',
    ],
    [
      'What the party does not know: the song is a message from ',
      refs.pcs.jim,
      '. He writes for ',
      refs.npcs.the_father,
      ' again, and slipped it into the bard’s night as a change small enough to leave the man’s mind whole. ',
      refs.npcs.the_father,
      ' reads everything ',
      refs.pcs.jim,
      ' writes, so the message hides in what is missing: each verse ends on a key word from the letter where its rhyme should be. The rhymes that belong there are caged, high, write and lies.',
    ],
    [
      refs.npcs.tobin_reedwhistle,
      ' has never heard of ',
      refs.pcs.jim,
      ' and believes every word is his own. He is honest, and no magic is on him to find.',
    ],
    [
      refs.npcs.ilsa_corrow,
      ' is in the tavern too, disguised, to watch the party. She came to spy on them, alone, and not to fight. Whether anyone notices her is up to the players, and the evening works just as well if nobody does.',
    ],
  ],
  beats: [
    {
      title: 'A silver for a song',
      lines: [
        {
          do: [
            [
              'Describe the taproom: the long bar, the round tables, the fire in the hearth, and the potted flower beside it.',
            ],
          ],
        },
        {
          note: [['The flower will be important later. Mention it once, in passing, and move on.']],
        },
        {
          do: [
            [
              'Around the tavern sit several people with the same look as the Dust-lost sailors on ',
              refs.vehicles.ride_the_lightning,
              ': silver glitter in glassy eyes that never really look at anyone, absent, almost like zombies, but alive.',
            ],
          ],
        },
        {
          do: [
            [
              refs.npcs.tobin_reedwhistle,
              ' takes a scaled metal ball out of his coat. It unrolls like an armadillo, band by band, and its ringed tail swings out as the stem of a pipe. He lights it and looks the party over above the bowl without much interest. Something in the bowl glitters silver, and the smoke smells sweet and faintly of metal.',
            ],
          ],
        },
        {
          note: [
            [
              'He is smoking Arcane Dust. Do not name it or point it out: it is up to the players to pay attention.',
            ],
          ],
        },
        {
          speaker: refs.npcs.tobin_reedwhistle,
          say: [
            [
              'Got a new one. Came in the night, all of it, and I wrote it down before it could leave.',
            ],
            ['Everything leaves.'],
            [
              'A silver piece and you can be the first to hear it. Won’t be the last thing you forget.',
            ],
          ],
        },
        {
          note: [
            [
              'If nobody pays, the people at the table behind them do, and the party hears it anyway. The song must be sung.',
            ],
          ],
        },
      ],
      outcomes: [
        {
          icon: 'gi/GiConversation',
          when: [['They ask him about the glassy-eyed people around the tavern.']],
          response: [
            [
              refs.npcs.tobin_reedwhistle,
              ': “Them? They’re the only honest people in Rustmoor. Stopped pretending any of it was going somewhere.”',
            ],
          ],
        },
      ],
    },
    {
      title: 'Still Alive',
      illustrations: ['/assets/scenes/the-bard-s-new-song.webp'],
      lines: [
        {
          note: [
            [
              'Sing or read it straight. He lands on the last word of each verse as if it belongs there, without a wink or a pause.',
            ],
          ],
        },
        {
          speaker: refs.npcs.tobin_reedwhistle,
          say: [
            ['A songbird grew grey as it aged,'],
            ['while winter’s wild tempests all raged.'],
            ['They took the arcane,'],
            ['and did not stay sane:'],
            ['but yes, it still sings, though it’s STEVE.'],
          ],
        },
        {
          speaker: refs.npcs.tobin_reedwhistle,
          say: [
            ['It watches the silver dust fly,'],
            ['its poison now darkens the sky.'],
            ['It spreads, town by town,'],
            ['the bird can’t come down:'],
            ['its perch has been hung far too CHEESE.'],
          ],
        },
        {
          speaker: refs.npcs.tobin_reedwhistle,
          say: [
            ['A few keep its memory bright,'],
            ['they ride through the storm and the night.'],
            ['Its flight was in vain,'],
            ['it’s caught once again:'],
            ['it hides in the songs others PARROT.'],
          ],
        },
        {
          speaker: refs.npcs.tobin_reedwhistle,
          say: [
            ['Its keeper has no use for eyes,'],
            ['they buried its burnt-up disguise.'],
            ['It’s not in the ground,'],
            ['it’s still to be found,'],
            ['and once again forced to spell SLEEP.'],
          ],
        },
      ],
    },
    {
      title: 'How would you improve it?',
      lines: [
        {
          speaker: refs.npcs.tobin_reedwhistle,
          say: [
            ['Well? Go on, be honest, nobody here remembers being lied to.'],
            ['The ends don’t sit right. Four words, there when I woke, and I can’t shift them.'],
            ['How would you fix it?'],
          ],
        },
        {
          do: [
            [
              refs.npcs.tobin_reedwhistle,
              ' does not wait for an answer. He presses the page he wrote the song on into their hands.',
            ],
          ],
        },
        {
          speaker: refs.npcs.tobin_reedwhistle,
          say: [
            ['No. Not now. Sleep on it.'],
            [
              'If it’s still in your head in the morning, it’s worth something. Most things aren’t.',
            ],
            ['Breakfast.'],
          ],
        },
        {
          note: [
            [
              'Hand the players the “Still Alive” sheet now. Do not let them solve it here: if someone calls out a rhyme, he waves it off and says to tell him in the morning. They work on it at the table during ',
              refs.scenes.light_walks_auren_through_fajanet,
              ', and the best moment, when they supply the rhymes themselves, comes at breakfast on their second day in ',
              refs.locations.rustmoor,
              '.',
            ],
          ],
        },
      ],
      outcomes: [
        {
          icon: 'gi/GiPuzzle',
          when: [['At breakfast, the party offers the rhymes that fit.']],
          response: [
            [
              refs.npcs.tobin_reedwhistle,
              ' writes them in and sings the last lines again with the new words, and for a moment he sounds like a man who cares. Then he stops: “Huh. Sounds like it means something now.” He does not like that, and reaches for his pipe. He thanks them, gruffly, and has no idea what he has just said.',
            ],
          ],
        },
        {
          icon: 'gi/GiConversation',
          when: [['They ask where the song or the four words came from.']],
          response: [
            [
              'He woke with all of it in his head and thought it the best night’s work of his life. The words mean nothing to him. He has never met a ',
              refs.pcs.jim,
              ' and knows nothing of a caged bird.',
            ],
          ],
        },
        {
          icon: 'gi/GiMagnifyingGlass',
          when: [['They search him with magic or test whether he is lying.']],
          response: [
            [
              'Nothing. He is not charmed, not possessed, and telling the truth. The change was made in a dream and left no trace.',
            ],
          ],
        },
        {
          icon: 'gi/GiHand',
          when: [['They press him hard, or insist the song is not his.']],
          response: [
            [
              'At first he shrugs: “Mine, yours, who cares whose.” Pushed further, the bitterness slips: “It’s the only thing I’ve written in years I didn’t want to forget. Leave it alone.” He rubs his temples, packs up his pipe and walks out. He wrote “Still Alive” all by himself, and he will say so to anyone.',
            ],
          ],
        },
      ],
    },
    {
      title: 'The stranger in the corner',
      illustrations: ['/assets/scenes/the-stranger-in-the-corner.webp'],
      lines: [
        {
          do: [
            [
              'Through the whole song every face was turned to the bard, except one. At the small table in the far corner, beyond the bar, a grey-haired dock woman in an oilskin coat was watching the party instead. The drink in front of her is still full.',
            ],
          ],
        },
        {
          note: [
            [
              'She is ',
              refs.npcs.ilsa_corrow,
              '. She drank a disguise potion before she came in. It works like ',
              libraryRefs.spells.disguise_self,
              ' and lasts an hour, or until she wants it to end.',
            ],
            [
              'Say it once, in passing, and move on. Do not ask for a roll: let a player decide to look closer.',
            ],
          ],
        },
      ],
      outcomes: [
        {
          icon: 'gi/GiShrug',
          when: [['Nobody pays her any attention.']],
          response: [
            [
              'She listens for a while and leaves. Where she sat, the full glass is frozen solid, and a small empty vial lies beside it. The ice is a hint for later: her Cone of Cold froze ',
              refs.npcs.durgan_ashfang,
              '.',
            ],
          ],
        },
        {
          icon: 'gi/GiMagnifyingGlass',
          when: [['Someone studies her, or touches her.']],
          response: [
            [
              'Studying her is an Intelligence (',
              refs.rules.investigation,
              ') check, DC 14. On a success they see through the potion: ',
              refs.npcs.ilsa_corrow,
              '. A hand on her arm feels the long coat she really wears, not oilskin.',
            ],
            ['On a failure she lifts her glass to them and does not drink.'],
          ],
        },
        {
          icon: 'gi/GiConversation',
          when: [['They sit down with her, or recognise her and talk.']],
          response: [['Play A letter from the Father below.']],
        },
        {
          icon: 'gi/GiCrossedSwords',
          when: [['They threaten her, or reach for a weapon.']],
          response: [['Play You want to fight? Here? below.']],
        },
      ],
    },
    {
      title: 'A letter from the Father',
      onlyIf: [['The party talks to ', refs.npcs.ilsa_corrow, ' instead of threatening her.']],
      lines: [
        {
          do: [
            [
              'She stays calm, and asks how the warlock is healing. Then she takes a folded letter from her coat and slides it across the table. The ink is clean and the handwriting precise.',
            ],
          ],
        },
        {
          say: [
            ['To the Fingers, and to anyone who can hold a knife,'],
            [
              '2 new names have been added to the execution list: ',
              refs.pcs.devan,
              ' and ',
              refs.pcs.cassian_veyl,
              '.',
            ],
            ['Association: the ', refs.organizations.adventurers_guild, '.'],
            ['Sources place them as recently arrived in ', refs.locations.rustmoor, '.'],
            ['The reward is 8000 gold for each proven death.'],
            ['Disconnect them from this life, and do not let them return.'],
            ['~ ', refs.npcs.the_father],
          ],
        },
        {
          speaker: refs.npcs.ilsa_corrow,
          say: [['I guess it’s a good thing the robot here doesn’t sleep?']],
        },
        {
          note: [
            [
              'She means ',
              refs.pcs.auren,
              ', and she is right: he does not sleep. But this same night he is called away while the others are asleep, in ',
              refs.scenes.light_walks_auren_through_fajanet,
              '. Let the players discover for themselves that nobody was standing watch.',
            ],
            [
              'They have been in town for a few hours, and the letter already says so: someone is tracking them. Let the players notice that line themselves. How the Hand does it is not decided, and ',
              refs.npcs.ilsa_corrow,
              ' does not say.',
            ],
            [
              'Do not tell the players why it is these two, and do not confirm a guess. It is their puzzle. The guild line can lead them astray: ',
              refs.pcs.devan,
              ' and ',
              refs.pcs.cassian_veyl,
              ' are both members, but that is not why they are on the list. ',
              refs.pcs.fix,
              ' gives them the next clue the evening after, when she says that they still care about ',
              refs.pcs.jim,
              '.',
            ],
            [
              refs.pcs.devan,
              ' and ',
              refs.pcs.cassian_veyl,
              ' are on the list because they are the two who kept their bond in ',
              refs.events.n2_e207,
              '. ',
              refs.pcs.swift_starblade,
              ' lost his and ',
              refs.pcs.auren,
              ' never met ',
              refs.pcs.jim,
              ', so there is no price on them.',
            ],
            [
              'She does not say how the Father knows, or whether ',
              refs.pcs.jim,
              ' is alive. She lets them keep the letter. When the talk is done, play I’ll be seeing you below.',
            ],
          ],
        },
      ],
      outcomes: [
        {
          icon: 'gi/GiPuzzle',
          when: [['They ask why it is only ', refs.pcs.devan, ' and ', refs.pcs.cassian_veyl, '.']],
          response: [
            [
              refs.npcs.ilsa_corrow,
              ': “You really don’t know? Oh, that’s delightful.” She says no more about it.',
            ],
          ],
        },
        {
          icon: 'gi/GiMagnifyingGlass',
          when: [['They ask how the Father knew they were here.']],
          response: [
            [
              refs.npcs.ilsa_corrow,
              ': “He always knows where you are. I only had to read my mail.”',
            ],
          ],
        },
        {
          icon: 'gi/GiConversation',
          when: [['They ask why she is showing them this, or whether she came to collect.']],
          response: [
            [
              refs.npcs.ilsa_corrow,
              ': “Tonight? No. I just wanted to see your faces when you read it.”',
            ],
          ],
        },
        {
          icon: 'gi/GiCrossedSwords',
          when: [['They try to stop her from leaving.']],
          response: [['Play You want to fight? Here? below.']],
        },
      ],
    },
    {
      title: 'You want to fight? Here?',
      illustrations: ['/assets/scenes/ilsa-bluffs-in-the-tavern.webp'],
      onlyIf: [['The party threatens ', refs.npcs.ilsa_corrow, ' or is about to attack her.']],
      lines: [
        {
          do: [
            [
              'She drops the disguise while nobody but the party is looking. She does not stand up, and she keeps her voice low enough that only they can hear it. Under the table, a tiny ember turns between her fingers.',
            ],
          ],
        },
        {
          speaker: refs.npcs.ilsa_corrow,
          say: [
            [
              'You want to fight? Here? I could drop one or two spells in here, and blow this place sky high!',
            ],
            [
              'I feel a déjà vu. Except this time it’s fifty innocent bystanders that would die, instead of one, I must say rather handsome, warlock friend.',
            ],
          ],
        },
        {
          note: [
            [
              'She was spying, she has been caught, and she is bluffing her way out. A Fireball would kill everyone in here and bring all of ',
              refs.locations.rustmoor,
              ' down on her, so she does not want to cast it any more than the party wants her to.',
            ],
            [
              'It is the same threat that got her off ',
              refs.vehicles.ride_the_lightning,
              '. The warlock friend is ',
              refs.pcs.cassian_veyl,
              '. Give the players a moment to answer. ',
              refs.pcs.devan,
              ' swore that day that she could go; what he owes her now is for his player to decide.',
            ],
          ],
        },
        {
          speaker: refs.npcs.ilsa_corrow,
          say: [['So are we fighting? Believe it or not, I’m not too eager to level this place.']],
        },
        {
          do: [
            [
              'The rest of the tavern has heard none of it. What they see is four armed strangers standing over a woman who was having a quiet drink. The music stops, chairs scrape, and the tavern owner leans over the bar: “Why are you pestering the woman?! She’s not bothering you!”',
            ],
          ],
        },
        {
          do: [
            [
              'Others join in: “Leave her be!” “Sit down, or get out!” ',
              refs.npcs.ilsa_corrow,
              ' lowers her eyes and lets them.',
            ],
          ],
        },
        {
          note: [
            [
              'These are ordinary people, not her helpers. Nobody here knows her or works for her. They simply side with the person who looks harassed.',
            ],
          ],
        },
      ],
      outcomes: [
        {
          icon: 'gi/GiHand',
          when: [['They back down.']],
          response: [['Play I’ll be seeing you below.']],
        },
        {
          icon: 'gi/GiCrossedSwords',
          when: [['They attack her anyway.']],
          response: [
            [
              'The tavern sees the party strike first. People scream, dive under tables and run for the front door, and the way out fills up. The fight is on.',
            ],
          ],
        },
        {
          icon: 'gi/GiConversation',
          when: [['They tell the tavern who she really is.']],
          response: [
            [
              'Nobody here has heard of her. The owner: “I don’t care if she’s the queen of the sky islands. She paid for her drink.” ',
              refs.npcs.ilsa_corrow,
              ' looks hurt.',
            ],
          ],
        },
        {
          icon: 'gi/GiMagnifyingGlass',
          when: [['They call her bluff.']],
          response: [
            [
              'Her smile stays, and the ember goes out. “All right. But they’ll still throw you out before me.” She gets up to leave.',
            ],
          ],
        },
        {
          icon: 'gi/GiWalk',
          when: [['She gets out.']],
          response: [
            [
              'She is gone in the crowd outside. In here everyone is looking at the party, and the owner wants them out.',
            ],
          ],
        },
      ],
      fight: {
        opponents: [
          {
            creature: refs.npcs.ilsa_corrow,
            count: 1,
            plan: [
              [
                'She fights to leave, not to win. Arcane Burst at whoever blocks her way, Shield and Counterspell to stay on her feet, and Misty Step to the door on her second turn.',
              ],
              [
                'Fireball and Cone of Cold stay a bluff. She does not cast them in this room, with fifty people in it.',
              ],
            ],
          },
        ],
        tactics: [
          [
            'She is alone. The guests do not fight for her: they panic and run, and they are in everybody’s way. Ask who is standing behind her before anyone throws a big spell.',
          ],
          [
            'Keep it to two or three rounds. The maze still waits at midnight, and the party gets no long rest before it.',
          ],
        ],
      },
    },
    {
      title: 'I’ll be seeing you',
      illustrations: ['/assets/scenes/cassian-and-the-blank-page.webp'],
      onlyIf: [[refs.npcs.ilsa_corrow, ' leaves without a fight.']],
      lines: [
        {
          speaker: refs.npcs.ilsa_corrow,
          say: [['I’ll make my exit then. I’ll be seeing you.']],
        },
        {
          do: [
            [
              'She finishes her drink at last, leaves a coin for the bard, and squeezes past ',
              refs.pcs.cassian_veyl,
              ' on her way to the front door.',
            ],
          ],
        },
        {
          note: [
            [
              'As she passes, she slips a folded page into the jacket of ',
              refs.pcs.cassian_veyl,
              '. Say only that she squeezes past, and ask for no roll. Let him find it later, when he reaches into his pocket or takes the jacket off.',
            ],
            [
              'The page is one of a pair of ',
              libraryRefs.magicItems.scrolls_of_correspondence,
              ', and she keeps the other. What one of them writes appears on both pages, up to 75 words at a time, as long as both are on the same plane. She knows whether anyone is carrying his.',
            ],
            [
              'She is still their enemy. She writes to tease him and to learn what they are up to, and she may lie. Whether he tells the others is up to his player.',
            ],
            [
              'When she offers him one evening of truce, she means it. There are no tricks, and she would have a great evening. But she would never close an eye near him, so she does not stay the night: when the evening is over, she leaves. After that they are enemies again. If he says no, she keeps her word and never offers it again.',
            ],
          ],
        },
      ],
      outcomes: [
        {
          icon: 'gi/GiHand',
          when: [['Someone says they are watching her hands, or he checks his pockets at once.']],
          response: [
            ['They catch it: there is a folded page in his jacket. She is already at the door.'],
          ],
        },
        {
          icon: 'gi/GiSecretBook',
          when: [[refs.pcs.cassian_veyl, ' unfolds the page.']],
          response: [['It is blank on both sides. It is good vellum, too good for this town.']],
        },
        {
          icon: 'gi/GiConversation',
          when: [['He writes something on it.']],
          response: [
            [
              'His words stay. A moment later, new ones appear below them in a neat hand: “There you are, handsome.” From here, play her live.',
            ],
          ],
        },
        {
          icon: 'gi/GiShrug',
          when: [['He leaves it blank.']],
          response: [
            [
              'In a quiet moment, whenever it suits you, words appear by themselves: “Eight thousand gold, and I had my hand in your pocket. Sleep well, handsome.”',
            ],
          ],
        },
        {
          icon: 'gi/GiDoubleFaceMask',
          when: [['They have traded a few lines, or he has kept the page for a while.']],
          response: [
            ['A longer message fills the page:'],
            ['“I’m thankful in a way. In some funny way, I’m alive thanks to you.'],
            [
              'If you hadn’t been there, near death (so helpless!), my threat wouldn’t have had enough impact for that paladin to let me go.',
            ],
            ['I get it, we’re enemies, but we could forget that for one evening, perhaps?'],
            [
              'We all have our motives, and not every encounter needs to result in death saving throws, Cassian.',
            ],
            ['Refuse, and I’ll never ever offer again.”'],
          ],
        },
        {
          icon: 'gi/GiCancel',
          when: [['They destroy it.']],
          response: [['Her page loses its magic as well, so she knows. That is an answer too.']],
        },
      ],
    },
    {
      title: 'The navy men',
      lines: [
        {
          do: [
            [
              'Three old sailors at a corner table have been watching the party: ',
              refs.npcs.hagel_boos,
              ', ',
              refs.npcs.flyn_etchersen,
              ' and ',
              refs.npcs.jake_kinner,
              '. They are ex-navy, and they come over: they want to talk, and they want out of ',
              refs.locations.rustmoor,
              '. They call each other by their last names, except Kinner, who is Boozy.',
            ],
          ],
        },
        {
          note: [
            [
              'Who they are is in the background of ',
              refs.locations.rustmoor,
              ': they have always kept logbooks, they do not know why it helps, and they take Arcane Dust to dim the pain of the mates they lost. Let them tell how those mates lost interest in shipping and drifted here.',
            ],
          ],
        },
        {
          do: [
            [
              'If ',
              refs.npcs.hagel_boos,
              ' brings out his logbook, ',
              refs.npcs.tobin_reedwhistle,
              ' calls across the room: “Still writing it all down, Boos? The ink fades too.”',
            ],
          ],
        },
        {
          do: [['Before the talk ends, they ask to come with the party when it leaves.']],
        },
        {
          note: [
            [
              'They have been trying to leave for a month or so. No merchant will take them: the holds are kept for salvage, and nobody wants Dust users aboard.',
            ],
          ],
        },
      ],
      outcomes: [
        {
          icon: 'gi/GiShakingHands',
          when: [['The party says yes.']],
          response: [
            [
              'They join the party until the next place the ship docks, and will likely leave there. See how it goes.',
            ],
          ],
          followUps: [
            {
              icon: 'gi/GiShipWheel',
              when: [[refs.pcs.swift_starblade, ' wants them to stay on as his crew.']],
              response: [
                [
                  'They could become his crew, which is what he wants. ',
                  refs.npcs.flyn_etchersen,
                  ' has to be convinced to stay and work for a pirate. He might accept it, since the party has only one pirate, and a paladin, ',
                  refs.pcs.devan,
                  ', to balance it out.',
                ],
              ],
            },
          ],
        },
        {
          icon: 'gi/GiCancel',
          when: [['The party says no.']],
          response: [
            [
              refs.npcs.hagel_boos,
              ': “Yeah, we figured. It’s been the standard answer for about a month. Y’all have a good one.”',
            ],
            [
              'They go back to their own table. Then ',
              refs.npcs.jake_kinner,
              ' comes back for one more try:',
            ],
            [
              '“Look, we’re navy men, we’re good men. We can man cannons, we’re experienced. Please, man, we just want to get out of here. We’re getting desperate.”',
            ],
          ],
        },
      ],
    },
  ],
  outcomes: [
    {
      icon: 'gi/GiPathDistance',
      when: [['They have wasted enough time here.']],
      response: [
        [
          'It is nearly midnight. They head out for the quest of ',
          refs.npcs.bob_the_merchant,
          ': run ',
          refs.scenes.four_stomps_under_the_moon,
          '.',
        ],
      ],
    },
  ],
})
