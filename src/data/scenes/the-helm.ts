import { refs as libraryRefs } from '#/data/generated/library-refs.ts'
import { refs } from '#/data/generated/refs.ts'
import { create as createScene } from '#/definitions/scene.ts'

export default createScene({
  name: 'The Helm',
  illustrations: ['/assets/scenes/the-helm.webp'],
  location: refs.locations.ride_the_lightning_main_deck,
  battleMaps: [refs.locations.ride_the_lightning_main_deck],
  npcs: [
    refs.npcs.ilsa_corrow,
    refs.npcs.silas_wren,
    refs.npcs.sergeant_collins,
    refs.npcs.durgan_ashfang,
    refs.npcs.tempest_sailor,
  ],
  setup: [
    [
      'The bridge of ',
      refs.vehicles.ride_the_lightning,
      ', the last fight aboard. ',
      refs.npcs.sergeant_collins,
      ' told the party he would be waiting (',
      refs.scenes.collins_s_challenge,
      '), so the bridge is ready for them. This is a fight of its own, with a fresh initiative: the talk with ',
      refs.npcs.sergeant_collins,
      ' can decide its order.',
    ],
  ],
  beats: [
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
            refs.npcs.ilsa_corrow,
            '’s Fireball can drop ',
            refs.pcs.swift_starblade,
            ' in one go, so spread her attacks around. Easier: have her cast only one Fireball.',
          ],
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
            ['Run ', refs.scenes.whose_ship_now, '.'],
          ],
        },
      ],
    },
  ],
  combat: {
    morale: [
      [
        'The Helm has no escape pods, and ',
        refs.npcs.ilsa_corrow,
        ' does not bail. Below half her hit points, she runs for the crystal room (see the script). If she overloads it, the crystal fails: see the outcomes of ',
        refs.scenes.taking_back_a_battle_cruiser,
        '. ',
        refs.npcs.silas_wren,
        ' is only an image and never fights (see the script).',
      ],
    ],
    terrain: [
      [
        'A closed room under a roof. The ship tilts whenever it is hit. The helm stands aft and raised, with stairs on both sides.',
      ],
      [
        'The floor is covered in a thin film of blood, about a millimetre deep, and it is slippery. Moving in a straight line needs no roll. Whoever wants to change direction during their move, to go around someone or turn toward the stairs, makes a DC 10 ',
        refs.rules.acrobatics,
        ' or ',
        refs.rules.athletics,
        ' check, their choice. On a failure, they slide on in the direction they were going, and their move ends. This goes for friend and foe alike.',
      ],
    ],
  },
  aboard: refs.vehicles.ride_the_lightning,
})
