import { refs as libraryRefs } from '#/data/generated/library-refs.ts'
import { refs } from '#/data/generated/refs.ts'
import { create as createScene } from '#/definitions/scene.ts'

export default createScene({
  name: 'Taking back a battle-cruiser',
  illustrations: ['/assets/scenes/taking-back-a-battle-cruiser.webp'],
  location: refs.locations.ride_the_lightning_main_deck,
  battleMaps: [
    refs.locations.ride_the_lightning_main_deck,
    refs.locations.ride_the_lightning_gun_deck,
  ],
  npcs: [
    refs.npcs.ilsa_corrow,
    refs.npcs.silas_wren,
    refs.npcs.sergeant_collins,
    refs.npcs.durgan_ashfang,
    refs.npcs.hand_breaker,
    refs.npcs.dust_lost_sailor,
    refs.npcs.cloaked_snatcher,
    refs.npcs.tempest_soldier,
    refs.npcs.tempest_sailor,
    refs.npcs.onana_tempest,
    refs.npcs.captain_garran,
  ],
  setup: [
    [
      'Above the islands the fleet is turning on itself: cruisers in the colours of the ',
      refs.organizations.tempest_family,
      ' fire on each other. ',
      refs.npcs.onana_tempest,
      ' points out the nearest one shooting at its own side: ',
      refs.vehicles.ride_the_lightning,
      '.',
    ],
    [
      'The party comes aboard at the bow (',
      refs.scenes.boarding_ride_the_lightning,
      '). Whoever holds the helm holds the ship, and ',
      refs.npcs.onana_tempest,
      ' wants it back.',
    ],
    [
      'Whenever a ',
      refs.npcs.dust_lost_sailor,
      ' comes into view, describe the look: Silver glitter sits in their glassy eyes, and those eyes never really look at another person. They are emotionally and intellectually absent, almost like zombies, but they are not dead. Make it stick: the party will see the same look again in ',
      refs.locations.rustmoor,
      '.',
    ],
  ],
  beats: [
    {
      title: 'Before they land',
      lines: [
        {
          do: [
            [
              'The fight goes in steps, room by room. Every room is closed by default. You can have a door open at any time, by chance or because someone opens it on purpose.',
            ],
            [
              'Run it as one encounter in the tracker, played as a string of short fights. The players keep the initiative they rolled for boarding for the whole ship. Between rooms, drop out of turns and let them move and talk freely.',
            ],
            [
              'The encounter lists every room. When a door opens, bring that room in there, and its enemies join the roster. They roll initiative then, once for each group (the ',
              refs.npcs.cloaked_snatcher,
              's, and one each for ',
              refs.npcs.ilsa_corrow,
              ' and ',
              refs.npcs.sergeant_collins,
              '), so you only track a few turns.',
            ],
            [
              'Put ',
              refs.npcs.ilsa_corrow,
              ' and her group on the map from the start, but they only move once someone reaches the helm or she is attacked.',
            ],
          ],
        },
        {
          note: [
            ['It starts easy and tightens room by room.'],
            [
              'The enemies aboard are softer than a ',
              refs.npcs.tempest_soldier,
              ': they are drugged up, and less emotionally invested.',
            ],
            [
              'The curve is deliberate. The bow is the easy slaughter: let the players enjoy it, and describe every kill big. After that every room hits hard: the ',
              refs.npcs.hand_breaker,
              's are there to drop ',
              refs.pcs.devan,
              ' at least once before the bridge, so that he and the party arrive there worn down.',
            ],
            [
              'This is meant to be a High-difficulty fight, close to deadly. ',
              refs.npcs.ilsa_corrow,
              '’s Fireball can drop ',
              refs.pcs.swift_starblade,
              ' in one go, so spread her attacks around. Easier: have her cast only one Fireball. Harder: she joins the fight on round one.',
            ],
            [
              'The doors are the dial you can turn in the middle of the fight. Shut, each fight stays in its own room. Open one, and the next room joins in.',
            ],
          ],
        },
      ],
    },
    {
      title: 'The cannons',
      lines: [
        {
          do: [
            [
              'The loyal cruisers keep firing at ',
              refs.vehicles.ride_the_lightning,
              ' while the party fights aboard it. That is colour, not a rule: now and then, describe a cannonball slamming into the hull, the deck shuddering underfoot, smoke drifting through a hatch. Nobody is hurt by it and nothing is tracked.',
            ],
          ],
        },
        {
          note: [
            [
              'Escape pods: the deck plan of ',
              refs.vehicles.ride_the_lightning,
              ' shows which rooms have them. Climbing in and launching costs an action, and that character is out of the fight.',
            ],
          ],
        },
      ],
    },
    {
      title: 'The bow',
      lines: [
        {
          do: [
            ['Played in ', refs.events.n2_e222, '.'],
            [
              'If the party investigates the front compartments, they can find the passage to the lower deck.',
            ],
          ],
        },
      ],
    },
    {
      title: 'The batteries',
      fight: {
        opponents: [
          {
            creature: refs.npcs.hand_breaker,
            count: 2,
            plan: [
              [
                'Both go for ',
                refs.pcs.devan,
                ': one bashes him ',
                refs.rules.prone,
                ', the other hits him with ',
                refs.rules.advantage,
                '. Knock him out, don’t kill him. They never run.',
              ],
            ],
          },
          {
            creature: refs.npcs.cloaked_snatcher,
            count: 2,
            plan: [
              [
                'Keep ',
                refs.pcs.swift_starblade,
                ' and ',
                refs.pcs.cassian_veyl,
                ' busy, and drag one of them through a door if they can. Once the Breakers are down, they run for the escape pod.',
              ],
            ],
          },
        ],
      },
      lines: [
        {
          do: [
            [
              'The batteries, whichever side the party opens first. The ',
              refs.npcs.hand_breaker,
              's were waiting for them after the bow: this is where the ship stops being easy.',
            ],
          ],
        },
      ],
    },
    {
      title: 'The lower deck',
      fight: {
        opponents: [
          {
            creature: refs.npcs.cloaked_snatcher,
            count: 4,
            plan: [
              [
                'Keep working the guns. One group at a time turns on the party, and only if the party attacks. If the players walk through without engaging anyone, let them. They run for the escape pod as soon as it goes badly.',
              ],
            ],
          },
        ],
      },
      onlyIf: [
        ['They find the passage and go below instead of fighting their way along the top level.'],
      ],
      lines: [
        {
          do: [
            [
              'Down on ',
              refs.locations.ride_the_lightning_gun_deck,
              ' there are about sixty ',
              refs.npcs.cloaked_snatcher,
              's. They are busy reloading and firing the cannons, and that keeps them distracted.',
            ],
            ['Its map is with the battlemaps of this scene: put it on the player screen.'],
            [
              'If the party engages them, they attack one group at a time. Bring a group into the encounter each time one turns on the party.',
            ],
            [
              'This can be the easy way: by the lower deck the party skips the top level and goes straight to the bridge section.',
            ],
          ],
        },
      ],
    },
    {
      title: 'The Barracks',
      onlyIf: [['They return to the barracks.']],
      lines: [
        {
          do: [
            [
              'The guards were dealt with in ',
              refs.events.n2_e223,
              '. Four ',
              refs.npcs.tempest_soldier,
              's lie tied up among the bunks. They are ',
              refs.rules.unconscious,
              ' and wear the uniform of the ',
              refs.organizations.tempest_family,
              ', so the party can work out that they are likely allies.',
            ],
            [
              'Whoever investigates sees them breathing. Spoken to, they stir and say they are too exhausted to fight. That is the lure: it tempts the party to spend potions or other resources on them.',
            ],
            [
              'Cutting one soldier loose takes an action. Any healing gets one back on their feet with that many hit points. Roll initiative once for all the soldiers who are up if they enter a fight.',
            ],
          ],
        },
        {
          note: [
            ['What a woken soldier gives back:'],
            [
              'In the fight: they fight alongside the party, soak hits meant for them, and draw spells such as Hold Person away from them. Bring the ones they wake into the encounter.',
            ],
            [
              'What they know: the way to the bridge, ',
              refs.npcs.sergeant_collins,
              '’s habits, and that ',
              refs.npcs.silas_wren,
              ' has been giving orders on the bridge beside ',
              refs.npcs.ilsa_corrow,
              '. They believe he is really there.',
            ],
            [refs.npcs.captain_garran, ' hears who saved his crew.'],
          ],
        },
        {
          note: [
            [
              'Freed soldiers are still aboard when the fight is over, and they serve ',
              refs.npcs.onana_tempest,
              '. That makes keeping the ship for themselves a lot less easy for the party (',
              refs.scenes.garran_comes_for_the_cruiser,
              '). Do not solve that for them: present the problem, and let the players work out how to handle it.',
            ],
          ],
        },
      ],
    },
    {
      title: 'The crystal room',
      onlyIf: [['They go in to the crystal itself.']],
      lines: [
        {
          do: [
            [
              'The crystal sits in a room of its own at the centre of the ship. It is cramped, there are no enemies in it, and the cannonballs never reach it.',
            ],
          ],
        },
        { say: [['The moment you step in, you feel strange.']] },
        {
          do: [
            [
              'There is not much room: they have to squeeze around the crystal one by one. Each of them rolls ',
              refs.rules.athletics,
              ', and the roll sets how long the crossing takes them: the lower, the longer.',
            ],
            [
              'Then describe each crossing as the others see it from where they stand. The closer someone gets to the crystal, the faster they move, so the one who struggled longest was round it in a blink.',
            ],
            [
              'While they are in here, the constant boom of the cannons outside slows down, then stops. Let that be noticeable.',
            ],
          ],
        },
        {
          note: [
            [
              'What is going on is in the background of ',
              refs.vehicles.ride_the_lightning,
              '. Do not explain it. The clues are not obvious on purpose: the players have to investigate, and work out the rest for themselves.',
            ],
          ],
        },
        {
          note: [
            [
              'Sabotaging the crystal: an action and a DC 15 ',
              refs.rules.arcana,
              ' check, or 20 damage to the crystal (AC 13).',
            ],
          ],
        },
      ],
      outcomes: [
        {
          icon: 'gi/GiNightSleep',
          when: [['They work it out and take a ', refs.rules.long_rest, ' in the room.']],
          response: [
            [
              'They get the full rest, and outside it is as if no time has passed at all. When they come out, the cannons boom at full pace again.',
            ],
          ],
        },
      ],
    },
    {
      title: 'Collins in the passage',
      lines: [
        {
          do: [
            [
              refs.npcs.sergeant_collins,
              ' is waiting in the passage when the party comes out of the crystal room. If they rested inside, he was already on his way: to him no time has passed. If they skipped the crystal room, he meets them at the door to the Control room instead.',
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
              'If they attack him here, the Helm fight starts in this passage, and ',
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
    {
      title: 'The Helm',
      fight: {
        opponents: [
          {
            creature: refs.npcs.ilsa_corrow,
            count: 1,
            plan: [
              [
                'Stays at the wheel, at range. Fireball on a cluster, then Arcane Burst on whoever is hurt. Shield for a hit that would hurt, Counterspell for a heal or a big spell, Misty Step away from melee.',
              ],
            ],
          },
          {
            creature: refs.npcs.sergeant_collins,
            count: 1,
            plan: [
              [
                'Conquering Presence first, then Hold Person on ',
                refs.pcs.devan,
                '. While he is held, hit him from 5 ft.: every hit is a critical hit.',
              ],
            ],
          },
          {
            creature: refs.npcs.durgan_ashfang,
            count: 1,
            plan: [
              [
                'Hits ',
                refs.pcs.devan,
                ' while he is held, and covers ',
                refs.npcs.sergeant_collins,
                ' with his shield. He is a level 1 paladin: he goes down fast, so a careless party can kill him before ',
                refs.pcs.devan,
                ' reaches him.',
              ],
            ],
          },
        ],
        tactics: [
          [
            'A held creature cannot drink a potion: ',
            refs.pcs.devan,
            '’s friends have to break the hold.',
          ],
          [
            'By the numbers: ',
            refs.npcs.ilsa_corrow,
            ' and ',
            refs.npcs.sergeant_collins,
            ' (CR 6 each) carry this fight; ',
            refs.npcs.durgan_ashfang,
            ' (CR 1/2) barely adds to it. Together that is just past High for four level 5 characters.',
          ],
          [
            'An easy, fast Helm is intended: the party already fought through a full session to get here. If they rested in the crystal room and set the initiative order, let it be quick; do not push it harder.',
          ],
        ],
      },
      lines: [
        {
          do: [
            [
              'The Helm, the last fight and the only one left: ',
              refs.npcs.ilsa_corrow,
              ', the Finger of ',
              refs.organizations.the_eyeless_hand,
              ', commands the helm. ',
              refs.npcs.sergeant_collins,
              ' and ',
              refs.npcs.durgan_ashfang,
              ' stand with her. She hears the party coming and keeps the guns firing.',
            ],
            [
              'Behind her, two ',
              refs.npcs.tempest_sailor,
              's work the wheel and the controls. They are ',
              refs.npcs.onana_tempest,
              '’s own crew: loyal to her, clear-headed, with no Arcane Dust in them. They are forced to steer ',
              refs.vehicles.ride_the_lightning,
              ' on ',
              refs.npcs.ilsa_corrow,
              '’s orders while everyone else fights, and they do it as well as they can. They are on the party’s side, but they are not in the fight: they keep steering, whatever happens around them.',
            ],
            [refs.npcs.silas_wren, ' seems to stand beside her, but he is not aboard: see below.'],
          ],
        },
        {
          note: [
            [
              'Pacing: the fight should be over by about the middle of the next session, and an easy, fast fight is fine. If the party wants a ',
              refs.rules.long_rest,
              ' before they go up, the crystal room gives them one (see the crystal room).',
            ],
          ],
        },
        {
          note: [
            ['The bridge is ready for them, and the party cannot surprise anyone on it.'],
            [
              'Blood covers the floor inside the door. Anyone invisible leaves footprints in it. Whose blood it is, is not decided.',
            ],
            [
              refs.npcs.silas_wren,
              ' hears them. ',
              libraryRefs.spells.project_image,
              ' lets him hear through the image as if he stood there, and being invisible does not make anyone silent. Rule that he rolled high on his Perception: he finds every invisible PC, whatever they roll for ',
              refs.rules.stealth,
              '. He calls out where they are, and ',
              refs.npcs.ilsa_corrow,
              ' aims there.',
            ],
            [
              'The players already know he wears a blindfold and never misses a step. How he perceives, and why he wears the blindfold, is not decided: let it feel uncanny, and explain nothing.',
            ],
          ],
        },
        { do: [['When the party enters the Helm, read:']] },
        {
          say: [
            [
              'The door to the helm stands open. Blood covers the floor inside, dark and still wet from wall to wall. Up on the raised helm a woman in a long coat stands at the wheel, with two sailors in Tempest colours steering beside her, their eyes fixed ahead.',
            ],
            [
              refs.npcs.sergeant_collins,
              ' stands just inside the door, his hammer on his shoulder and his boots in the blood. At the foot of the stairs waits ',
              refs.npcs.durgan_ashfang,
              ', your best mate in the old squad: the smallest orc you ever knew, shorter than most humans, and the one you always looked out for. His eyes are glassy, with silver glitter in them, and they pass over you like you are a stranger.',
            ],
            [
              'At the rail, facing nobody, stands the grey-cloaked man with the black cloth over his eyes.',
            ],
          ],
        },
        {
          speaker: refs.npcs.silas_wren,
          say: [
            [
              'Starblade, and friends. Do come in. The sergeant has been pacing a groove in the deck.',
            ],
          ],
        },
        { do: [['If anyone is invisible:']] },
        {
          speaker: refs.npcs.silas_wren,
          say: [
            [
              'And you, just inside the door, two steps left, holding your breath. Do breathe. You’re making the sergeant nervous.',
            ],
          ],
        },
        {
          speaker: refs.npcs.sergeant_collins,
          say: [['You came. Good. At least you won’t die a coward.']],
        },
        { do: [['He turns and walks to the centre of the room. Read:']] },
        {
          say: [
            [
              'His footprints trail behind him through the blood, and one by one they slowly disappear into the thickening pool.',
            ],
          ],
        },
        {
          do: [
            [
              'The party chooses: start the fight straight away, or talk first. ',
              refs.pcs.devan,
              ' can work on both men, and each does something different:',
            ],
            [
              refs.npcs.sergeant_collins,
              ': pointing out the inconsistencies in his memory, before the fight, is how the party wins the initiative. They set the whole order.',
            ],
            [
              refs.npcs.durgan_ashfang,
              ': reconnecting with him, before or during the fight, turns him. He switches sides and fights with the party.',
            ],
          ],
        },
        {
          do: [
            [
              'If they talk: ',
              refs.npcs.sergeant_collins,
              ' is sober and can talk. He blames ',
              refs.pcs.devan,
              ' for the squad dying in ',
              refs.locations.fairhaven,
              ': ',
              refs.pcs.devan,
              ' left to join a guild and never came back to help protect the city. ',
              refs.npcs.the_father,
              ' brought him back for a new chance at glory. All he offers ',
              refs.pcs.devan,
              ' is an end to his coward’s existence.',
            ],
          ],
        },
        {
          speaker: refs.npcs.sergeant_collins,
          say: [['You fled like a coward, took a ship and sailed as your friends died.']],
        },
        {
          note: [
            [
              'He believes every word, because his memory was rewritten to fit. Each piece is close to the truth: ',
              refs.pcs.devan,
              ' did leave on a ship, while loading civilians onto it in ',
              refs.events.n2_e069,
              '. Do not explain who changed his memory.',
            ],
            [
              'He is full of anger and hate, and his memories are twisted, but the connection to ',
              refs.pcs.devan,
              ' is still there underneath. That is why the gaps can reach him.',
            ],
          ],
        },
        {
          do: [
            [
              'Catching him out: the way through is for ',
              refs.pcs.devan,
              ' to spot the twist in the memory and point it out, by asking questions or by putting the real story against his. Answer the questions as ',
              refs.npcs.sergeant_collins,
              ' and let him trip over the gaps. If they catch an inconsistency and point it out, see the outcomes.',
            ],
          ],
        },
        {
          note: [
            [
              'Gaps they can find: he died in the city, so how did he watch the ship sail? He calls it fleeing, but it was the third ship out, full of civilians, while the military had already left on the first. And ',
              refs.pcs.devan,
              ' had joined the guild days earlier, in ',
              refs.locations.fajanet,
              ', so he cannot have walked out on the squad in the middle of the fight.',
            ],
            [
              'The strongest gap: ',
              refs.npcs.sergeant_collins,
              ' himself approved ',
              refs.pcs.devan,
              ' leaving the squad, as his commanding officer, in ',
              refs.events.n2_e026,
              '. The man calling him a coward is the one who let him go.',
            ],
          ],
        },
        {
          do: [
            [
              'If they only want to roll: ',
              refs.pcs.devan,
              ' rolls ',
              refs.rules.persuasion,
              ', DC 15. Another player can help only by making a convincing argument for how they could possibly help, which gives him ',
              refs.rules.advantage,
              '. If the roll fails, the fight starts as usual.',
            ],
          ],
        },
        {
          do: [
            [
              'Reaching ',
              refs.npcs.durgan_ashfang,
              ': on his turn, ',
              refs.pcs.devan,
              ' can spend his action on a sincere plea to him, something like “I want to be your friend again.” Play it out first: if the player means it and says it in character, it works. If the player would rather roll, ',
              refs.rules.persuasion,
              ', DC 15, and a failure costs nothing but the action, so he can try again on a later turn. See the outcomes.',
            ],
            [
              'Before that, a shared memory, an old squad call or his name only makes him hesitate, as if at a sound he cannot place: on a DC 15 ',
              refs.rules.persuasion,
              ' check he loses his next turn. Other characters can help with a good line, which gives ',
              refs.pcs.devan,
              ' ',
              refs.rules.advantage,
              '.',
            ],
          ],
        },
        {
          do: [
            [
              refs.npcs.silas_wren,
              ' is not on the bridge. What stands beside ',
              refs.npcs.ilsa_corrow,
              ' is a ',
              libraryRefs.spells.project_image,
              ', cast from somewhere else off a ',
              libraryRefs.magicItems.spell_scroll_7th_level,
              '. He made the DC 17 spellcasting check for the scroll beforehand, and it worked.',
            ],
            [
              'He does not fight. He talks: he answers questions as he pleases, and he keeps working on ',
              refs.pcs.swift_starblade,
              ', taunting him and trying to win him over.',
            ],
          ],
        },
        {
          speaker: refs.npcs.silas_wren,
          say: [
            [
              'Still running errands for the ',
              refs.organizations.tempest_family,
              ', Starblade? The offer stands: a crew of your own, and your broom back. You only have to stop fighting on the losing side.',
            ],
          ],
        },
        {
          speaker: refs.npcs.silas_wren,
          say: [
            [
              'If you ever sail past ',
              refs.locations.fairhaven,
              ', give it my regards. That was my work. I was asked to make a point, and I made it properly.',
            ],
          ],
        },
        {
          note: [
            [
              'He means it: he led the attack in ',
              refs.events.n2_e066,
              '. This answers who summoned the monsters, and gives ',
              refs.pcs.devan,
              ' an enemy: ',
              refs.npcs.sergeant_collins,
              '’s squad died defending the city. If ',
              refs.npcs.sergeant_collins,
              ' hears it, it is a crack in the memory that blames ',
              refs.pcs.devan,
              '. It also breaks the splinter-cell story ',
              refs.npcs.the_father,
              ' put about: one of his own Fingers is boasting about it. Silas owns the attack alone; what part ',
              refs.npcs.giggles,
              ' played stays open.',
            ],
          ],
        },
        {
          note: [
            ['When the players try something on him:'],
            [
              'Anything physical, a weapon, a thrown object or a grab, passes straight through him.',
            ],
            [
              'An ',
              refs.rules.investigation,
              ' check against his spell save DC shows he is an illusion. ',
              libraryRefs.spells.detect_magic,
              ' shows an aura of illusion magic on him. ',
              libraryRefs.spells.true_seeing,
              ' sees straight through him.',
            ],
            [
              libraryRefs.spells.dispel_magic,
              ' ends the image only on a DC 17 check, or without a check when cast at 7th level. When it fails, he flickers.',
            ],
            [libraryRefs.spells.invisibility, ' and ', 'Hunger of Hadar', ' do nothing to him.'],
          ],
        },
        {
          note: [
            [
              'Clues for the table: ',
              refs.npcs.ilsa_corrow,
              ' glances at him whenever she reports, as if to a superior, and he flickers under ',
              libraryRefs.spells.dispel_magic,
              '.',
            ],
            [
              'The burnt scroll and the statuette the spell needs stay with the real ',
              refs.npcs.silas_wren,
              ', wherever he is: a reveal for later. How strong he really is stays open.',
            ],
          ],
        },
        {
          do: [
            [
              'When ',
              refs.npcs.ilsa_corrow,
              ' falls, or the image is seen through and ended, he says to her:',
            ],
          ],
        },
        {
          speaker: refs.npcs.silas_wren,
          say: [
            [
              'See you on the other side, my dear! Until next time, ',
              refs.organizations.beasts_and_dwarf,
              '!',
            ],
          ],
        },
        { do: [['He waves, pleased with himself, and is gone.']] },
        {
          do: [
            [refs.npcs.ilsa_corrow, ' does not bail. She goes down with the ship, and says why:'],
          ],
        },
        {
          speaker: refs.npcs.ilsa_corrow,
          say: [
            [
              refs.npcs.the_father,
              ' will just pull me back from death, like he did to so many others.',
            ],
          ],
        },
        {
          note: [
            [
              'Her last trick: when ',
              refs.npcs.ilsa_corrow,
              ' drops below half her ',
              refs.rules.hit_points,
              ', she runs for the crystal room to overload it. If she spends a full turn there, the crystal fails: see the outcomes. Say plainly where she is going, so the players can race her.',
            ],
          ],
        },
      ],
      outcomes: [
        {
          icon: 'gi/GiPointing',
          when: [
            [
              refs.pcs.devan,
              ' catches ',
              refs.npcs.sergeant_collins,
              ' on an inconsistency in his memory, or succeeds on the ',
              refs.rules.persuasion,
              ' roll.',
            ],
          ],
          response: [
            [
              'The two memories collide. ',
              refs.npcs.sergeant_collins,
              ' hesitates, grabs his head, then breaks into a rage he cannot aim.',
            ],
            [
              'The reward: the party chooses the whole initiative order for this fight, enemies included.',
            ],
          ],
        },
        {
          icon: 'gi/GiShakingHands',
          when: [[refs.pcs.devan, ' reaches ', refs.npcs.durgan_ashfang, ' with a sincere plea.']],
          response: [
            [
              'The glitter in his eyes dims, and for the first time he really looks at someone. The Dust loses its hold on him: he stops obeying ',
              refs.npcs.ilsa_corrow,
              ' and switches sides. He keeps his place in the initiative and fights with the party from his next turn, at ',
              refs.pcs.devan,
              '’s side. This can happen in the middle of the fight.',
            ],
            [
              'His memories do not come back. He does not know ',
              refs.pcs.devan,
              ', or the squad, or who he was. But he feels it: a familiarity with ',
              refs.pcs.devan,
              ' he cannot explain. He chooses to trust the man who called out to him, and stays close to him after the fight. They can build the friendship again from there.',
            ],
          ],
        },
        {
          icon: 'gi/GiDeathSkull',
          when: [['They kill ', refs.npcs.durgan_ashfang, '.']],
          response: [
            [
              'He falls a stranger. His glassy, glittering eyes pass over ',
              refs.pcs.devan,
              ' one last time, and there is nothing in them.',
            ],
          ],
        },
        {
          icon: 'gi/GiShipWheel',
          when: [
            [
              'They take the helm: ',
              refs.npcs.ilsa_corrow,
              ' is down and one of them holds the wheel.',
            ],
          ],
          response: [
            [
              'The guns fall silent and the loyal cruisers stop firing. The two ',
              refs.npcs.tempest_sailor,
              's at the wheel are free, and they steer for the loyal fleet unless the party tells them otherwise.',
            ],
            ['Run ', refs.scenes.garran_comes_for_the_cruiser, '.'],
          ],
        },
      ],
    },
    {
      title: 'After the bridge',
      lines: [
        {
          do: [
            [
              'With the Helm taken, the fight is over: drop out of turns. The party has a little time to decide what to do with ',
              refs.vehicles.ride_the_lightning,
              ' before ',
              refs.npcs.captain_garran,
              ' comes for it (',
              refs.scenes.garran_comes_for_the_cruiser,
              ').',
            ],
            [
              'The enemies still aboard leave the moment the party controls the ship: every ',
              refs.npcs.cloaked_snatcher,
              ' left on ',
              refs.locations.ride_the_lightning_gun_deck,
              ' runs for the escape pod there and ejects.',
            ],
          ],
        },
        {
          do: [
            [
              'The two ',
              refs.npcs.tempest_sailor,
              's at the wheel are free now, and the party can talk to them. They are loyal to ',
              refs.npcs.onana_tempest,
              ' and say out loud whose ship this is: hers.',
            ],
            [
              refs.pcs.swift_starblade,
              ' will most likely want to seize the ship. Whether the party lets him is up to the table. If he tries, he has to win the sailors over or take the wheel from them; they know how to fly her, and the party does not.',
            ],
          ],
        },
        {
          note: [
            [
              'The ',
              refs.npcs.tempest_soldier,
              's the party left tied up in the barracks can turn up in this argument, or later in ',
              refs.scenes.garran_comes_for_the_cruiser,
              ', and they are loyal to ',
              refs.npcs.onana_tempest,
              ' too.',
            ],
          ],
        },
        {
          note: [
            [
              'If ',
              refs.npcs.durgan_ashfang,
              ' survived and turned, he can leave in one of the escape pods: the start of his way home (see his background).',
            ],
          ],
        },
        {
          note: [
            [
              'A suggestion for the clock: the loyal fleet, with ',
              refs.vehicles.master_of_puppets,
              ', is closing in. That gives them a few minutes to decide, not a whole evening.',
            ],
            [
              'If ',
              refs.pcs.swift_starblade,
              ' pushes to seize the ship, let one of ',
              refs.npcs.silas_wren,
              '’s lines come back to him: a crew of his own. The party can wonder whose idea it really is.',
            ],
            [
              'Both ways forward are already prepared. If they hand the ship over, run ',
              refs.scenes.onana_sends_the_party_on,
              '. If they keep it, ',
              refs.npcs.onana_tempest,
              ' sends ',
              refs.vehicles.little_purple,
              ' to ',
              refs.locations.fajanet,
              ' with ',
              refs.beasts.wolfie,
              ', ',
              refs.npcs.crowy,
              ' and a letter (',
              refs.scenes.questions_for_light,
              ').',
            ],
            [
              'If they steal the ship, the ',
              refs.organizations.tempest_family,
              ' crew still aboard, the two ',
              refs.npcs.tempest_sailor,
              's and any ',
              refs.npcs.tempest_soldier,
              's, can leave in the escape pods too.',
            ],
          ],
        },
      ],
    },
  ],
  outcomes: [
    {
      icon: 'gi/GiHealthPotion',
      when: [['The fight goes badly, or a player signals for supplies.']],
      response: [
        [
          'Supplies in the middle of the fight: ',
          refs.npcs.captain_garran,
          ' can fire a boarding torpedo packed with supplies into whatever part of the ship the party holds. It opens like the others, with Potions of Healing inside. This is your call, not something they can count on: watch how they are doing, and send it when the fight is going badly and they would rather go on than bail out through the escape pods. A player can also think to signal for it.',
        ],
      ],
    },
    {
      icon: 'gi/GiFalling',
      when: [['The crystal fails, by their hand or hers.']],
      response: [
        [
          'The ship loses its lift and starts to fall. Everyone aboard has three rounds to reach an escape pod or ',
          refs.vehicles.little_purple,
          '. ',
          refs.vehicles.ride_the_lightning,
          ' is lost, but ',
          refs.organizations.the_eyeless_hand,
          ' loses it too.',
        ],
      ],
    },
    {
      icon: 'gi/GiParachute',
      when: [['They bail out in the escape pods.']],
      response: [
        [
          'The pods drift down to the sea, and ',
          refs.vehicles.master_of_puppets,
          ' collects them. The cruiser keeps fighting until it breaks up.',
        ],
      ],
    },
    {
      icon: 'gi/GiShipWreck',
      when: [['They all go down.']],
      response: [
        [
          'The ',
          refs.npcs.cloaked_snatcher,
          's knock them out rather than kill them, and they wake tied up in the Stern hold. ',
          refs.npcs.captain_garran,
          '’s boarders find them there, and the cruiser keeps firing on the ships of the ',
          refs.organizations.tempest_family,
          ' until he takes it.',
        ],
      ],
    },
  ],
  combat: {
    morale: [
      [
        'The Hand does not surrender, and the ',
        refs.npcs.hand_breaker,
        's never run. The ',
        refs.npcs.cloaked_snatcher,
        's are the exception: once they are the only enemies left in a room that has escape pods, they Disengage and run for one. When one of them reaches it, the pod pulls them all in and ejects, and every PC in that room hears in their mind “Do you wish to eject?”. Whoever answers yes is pulled in too.',
      ],
      [
        'The Helm has no escape pods, and ',
        refs.npcs.ilsa_corrow,
        ' does not bail. Below half her hit points, she runs for the crystal room (see the Helm in the script). ',
        refs.npcs.silas_wren,
        ' is only an image and never fights (see the Helm in the script).',
      ],
    ],
    terrain: [
      [
        'Closed rooms under a roof: there is a deck above, with nothing on it. The ship tilts whenever it is hit. The helm stands aft and raised, with stairs on both sides.',
      ],
    ],
    exits: [
      [
        refs.vehicles.little_purple,
        ' alongside, the escape pods in the sectors of ',
        refs.vehicles.ride_the_lightning,
        ' that have them, or bringing the ship down by its crystal.',
      ],
    ],
  },
  aboard: refs.vehicles.ride_the_lightning,
})
