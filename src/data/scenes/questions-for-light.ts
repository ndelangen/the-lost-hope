import { refs } from '#/data/generated/refs.ts'
import { create as createScene } from '#/definitions/scene.ts'

export default createScene({
  name: 'Questions for Light',
  location: refs.locations.fajanet_guildhall,
  illustrations: ['/assets/scenes/questions-for-light.webp'],
  npcs: [refs.npcs.light_13th_marshal],
  setup: [
    [
      'The party comes to ',
      refs.npcs.light_13th_marshal,
      ' with questions of their own. He has been waiting for this. This is the real recruitment into the guild, and there are no secrets: he simply answers. What is true behind every answer is in his background and that of the ',
      refs.organizations.adventurers_guild,
      '.',
    ],
    [
      'It comes on the party’s second day in ',
      refs.locations.rustmoor,
      ', after ',
      refs.scenes.light_walks_auren_through_fajanet,
      ' and ',
      refs.scenes.hex_is_waiting,
      ', when the booth opens. On the walk he spoke to ',
      refs.pcs.auren,
      ' alone and only asked. Once ',
      refs.pcs.auren,
      ' has passed, he only answers. He keeps nothing back, but the party must ask directed questions: a vague question gets a small answer, and a directed one gets everything he knows about it, truthfully.',
    ],
    [
      'There is no order to this scene. Let the players lead, and play whichever answer below fits what they ask. The party has a set amount of his time each day, about ten questions. Jokes and bad questions use it up just the same, and he sends them away to try again tomorrow. They can run this scene again on each later day, and ask ',
      refs.npcs.hex,
      ' for tips between visits (',
      refs.scenes.hex_is_waiting,
      ').',
    ],
    [
      'The aim: by the time they get here, the players can guess what he will tell them, from the Dust-lost, the bard and the logbooks of Rustmoor. If they guess it before he says it, that is a win. Let him confirm it.',
    ],
  ],
  beats: [
    {
      title: 'He does not look up',
      lines: [
        {
          do: [
            [
              refs.npcs.light_13th_marshal,
              ' sits behind stacks of paper, writing. He keeps writing while the party files in.',
            ],
          ],
        },
        {
          speaker: refs.npcs.light_13th_marshal,
          say: [
            ['I believe you have questions for me.'],
            [
              'Please be aware that this conversation has a price, and you are not the ones paying it.',
            ],
            ['Now ask.'],
          ],
        },
        {
          note: [
            [
              'Keep his answers short. Let him glance at his desk, and let his hand drift back to the pen between questions. He is friendly, never defensive, and never fills a silence. He does not explain the price unless they ask. Count their questions: he takes about ten, then goes to “Back to work”.',
            ],
          ],
        },
      ],
    },
    {
      title: 'Your ship came ahead of you',
      onlyIf: [['The party ran off with ', refs.vehicles.ride_the_lightning, '.']],
      lines: [
        {
          note: [
            [
              'Until now they have no idea where ',
              refs.vehicles.little_purple,
              ' went. ',
              refs.npcs.onana_tempest,
              ' sent her here to ',
              refs.locations.fajanet,
              ' with ',
              refs.beasts.wolfie,
              ', ',
              refs.npcs.crowy,
              ' and a letter (',
              refs.scenes.garran_comes_for_the_cruiser,
              '). She is moored in ',
              refs.locations.fajanet,
              ', with ',
              refs.beasts.wolfie,
              ' and ',
              refs.npcs.crowy,
              ' aboard, and the letter lies on the desk of ',
              refs.npcs.light_13th_marshal,
              '. ',
              refs.npcs.crowy,
              ' is recovering well: the people of ',
              refs.npcs.onana_tempest,
              ' looked after him and ',
              refs.beasts.wolfie,
              ' on the way. He will fly again in a few days.',
            ],
          ],
        },
        {
          do: [
            [
              'Without looking up, ',
              refs.npcs.light_13th_marshal,
              ' slides a folded sheet across the desk to them.',
            ],
          ],
        },
        {
          speaker: refs.npcs.light_13th_marshal,
          say: [
            [
              'Your ship arrived before you did. Your wolf and your bird are aboard. This came with them.',
            ],
          ],
        },
        {
          note: [
            [
              'His words are a draft. He reads nothing into the letter. Let the players pick it up and react first.',
            ],
          ],
        },
        {
          say: [
            ['To the 13th Marshal Light, from Onana Tempest.'],
            ['Dear ally,'],
            [
              'I regret to inform you our nation has suffered a defeat against ',
              refs.organizations.the_eyeless_hand,
              '. And that during this attack one of your guild’s members has been lost.',
            ],
            [
              'I have observed the party as requested, and they have shown courage, strength and a strong mind. Attached you will see their answers to the question you wished me to ask. It is my humble opinion they might be ready to endure your test.',
            ],
            ['Whilst we rebuild, perhaps we could renegotiate having a guildhall here, again.'],
            [
              'Would you be so kind to tell them I expect my ship returned to me, and that once so, they are welcome again.',
            ],
          ],
        },
        {
          note: [
            [
              'Read it evenly, without comment. The party expects fury, and the letter does not read that way. Why is in the motivations of ',
              refs.npcs.onana_tempest,
              ' and the background of the ',
              refs.organizations.tempest_family,
              '.',
            ],
          ],
        },
      ],
      outcomes: [
        {
          icon: 'gi/GiShipWheel',
          when: [['They decide to bring ', refs.vehicles.ride_the_lightning, ' back.']],
          response: [[refs.npcs.onana_tempest, ' keeps his word: they are welcome again.']],
        },
        {
          icon: 'gi/GiFlyingFlag',
          when: [['They decide to keep her.']],
          response: [
            [
              'Nobody punishes them and nobody argues. The welcome stays closed, and the fleet of the ',
              refs.organizations.tempest_family,
              ' still remembers.',
            ],
          ],
        },
        {
          icon: 'gi/GiConversation',
          when: [['They ask him about the letter, what he thinks, or what he wants them to do.']],
          response: [
            [
              'He answers only what is asked. On ',
              refs.npcs.onana_tempest,
              ': “He is a friend. I have few.” On what they should do about the ship: “He wrote to you, not to me.”',
            ],
          ],
        },
      ],
    },
    {
      title: 'Still connected',
      lines: [
        {
          note: [
            [
              'Before he sends them off, ',
              refs.npcs.light_13th_marshal,
              ' turns to ',
              refs.pcs.cassian_veyl,
              '. He held on to his bond with ',
              refs.pcs.jim,
              ' through the pulse because he valued belonging to the party (',
              refs.events.n2_e207,
              '). ',
              refs.pcs.devan,
              ' kept his too, through his promise to ',
              refs.pcs.fix,
              '.',
            ],
          ],
        },
        {
          speaker: refs.npcs.light_13th_marshal,
          say: [['Am I correct in assuming you still hold your connection to ', refs.pcs.jim, '?']],
        },
        {
          speaker: refs.npcs.light_13th_marshal,
          say: [['Tell me, Cassian. Is it just because of the contract?']],
        },
        {
          do: [
            [
              'He asks ',
              refs.pcs.devan,
              ' to recite the passage of the contract: ',
              refs.pcs.cassian_veyl,
              ' must do everything he can to prevent more deaths (',
              refs.events.n2_e077,
              ').',
            ],
          ],
        },
        {
          speaker: refs.npcs.light_13th_marshal,
          say: [
            [
              'If the reason for staying connected to ',
              refs.pcs.jim,
              ' is the contract, and only the contract, then I’ll have that removed.',
            ],
            [
              'But I suspect you do actually care about this party. It’s more than a job for you now. Is this true?',
            ],
          ],
        },
        {
          note: [['Let ', refs.pcs.cassian_veyl, '’s player answer.']],
        },
        {
          speaker: refs.npcs.light_13th_marshal,
          say: [
            ['I have kept my connection to him too.'],
            [
              'If you can hold on to this connection, you might, just might, be able to save him, Cassian.',
            ],
            ['I do not blame you for losing him, Cassian. This was not your fault.'],
          ],
        },
      ],
    },
    {
      title: 'Back to work',
      lines: [
        {
          note: [
            [
              'He ends the meeting himself, kindly, after about ten questions, or sooner if the questions turn idle.',
            ],
          ],
        },
        {
          speaker: refs.npcs.light_13th_marshal,
          say: [['I’m afraid I must return to my work now.'], ['Return tomorrow.']],
        },
      ],
    },
  ],
  outcomes: [
    {
      icon: 'gi/GiDoubleFaceMask',
      when: [[refs.pcs.cassian_veyl, ' asks what he meant by “a necessary evil”.']],
      response: [
        [
          '“I make the thing that is poisoning the world, and I hand it to the twelve who burn it.” A directed follow-up gets the rest of what he meant: the four meanings in his background.',
        ],
      ],
      followUps: [
        {
          icon: 'gi/GiConversation',
          when: [['They ask why he does it.']],
          response: [['“Because I stopped once.” If they ask what happened, see “Why not stop?”.']],
        },
      ],
    },
    {
      icon: 'gi/GiPrisoner',
      when: [['They ask why he may not own land or travel.']],
      response: [
        [
          '“They took my land, and everyone watched them do it. Then they could not agree who should have the last of it, or who would answer for the shadow. So I keep this.” He means ',
          refs.locations.fajanet,
          '. The rumour is true except for this one sliver, which few people know exists. “Twelve armies agreed on one thing in their lives: that I stay here.”',
        ],
      ],
      followUps: [
        {
          icon: 'gi/GiOpenGate',
          when: [['They ask what happens if he leaves.']],
          response: [['“They stop getting what I give them, and they come to take it.”']],
        },
      ],
    },
    {
      icon: 'gi/GiSecretBook',
      when: [['They ask whether the guild is all there is.']],
      response: [['“No. You are in the part that anyone can join.”']],
      followUps: [
        {
          icon: 'gi/GiPointing',
          when: [['They ask what the other part is for.']],
          response: [
            [
              'He tells them plainly what he needs people for, and watches their faces while he does. How they take it matters more to him than what they say.',
            ],
          ],
        },
      ],
    },
    {
      icon: 'gi/GiCancel',
      when: [['They ask why he does not simply stop.']],
      response: [['“I did, once.”']],
      followUps: [
        {
          icon: 'gi/GiFlyingFlag',
          when: [['They ask what happened.']],
          response: [['He tells them about the invasion and how he gave in.']],
        },
      ],
    },
    {
      icon: 'gi/GiMagnifyingGlass',
      when: [['They ask what he is always writing.']],
      response: [['“Everyone who uses it. While I remember them, they are not lost.”']],
      followUps: [
        {
          icon: 'gi/GiHourglass',
          when: [['They ask what happens while he is not writing.']],
          response: [
            [
              '“Then it is lost. That is the price I warned you of: someone out there is paying for this conversation with their memories, and with who they are.” This is the big one. Let it land, let them count back how long they have kept him talking, and go to “Back to work” soon after.',
            ],
          ],
        },
      ],
    },
    {
      icon: 'gi/GiPuzzle',
      when: [['They come angry, holding up the warning ', refs.pcs.jim, ' left them.']],
      response: [
        [
          'He does not defend himself. “',
          refs.pcs.jim,
          ' asked better questions than you have so far. Ask me what he asked.”',
        ],
      ],
    },
    {
      icon: 'gi/GiPathDistance',
      when: [['They ask him where ', refs.pcs.jim, ' is.']],
      response: [
        [
          '“I can track every adventurer by their tattoo. ',
          refs.pcs.jim,
          '’s is right outside the guildhall in Rustmoor, the one you came through.”',
        ],
        [
          'It is true, and it is all the tattoo tells him. It sits on ',
          refs.pcs.jim,
          '’s cut-out tongue, in the box ',
          refs.pcs.fix,
          ' is holding outside the ',
          refs.locations.rustmoor_guildhall,
          ' (',
          refs.scenes.fix_s_last_delivery,
          '). If they go out now, they find her there.',
        ],
      ],
    },
    {
      icon: 'gi/GiHoodedFigure',
      when: [['They ask who ', refs.npcs.the_father, ' is.']],
      response: [
        [
          '“A recruit who asked the right questions and drew the wrong conclusion.” Asked what he means, he tells them plainly: one of his earlier recruits learned that writing can change a person, and turned it into a weapon. He made ',
          refs.npcs.the_father,
          '.',
        ],
      ],
    },
    {
      icon: 'gi/GiSunrise',
      when: [['They ask how he means it to end.']],
      response: [
        [
          'He tells them his plan: one day he will put down the pen. Then the true cost lands on everyone at once, and the guild is meant to be the hope still standing. Then he asks: “What would you give up to end it?” and listens to each of them.',
        ],
      ],
    },
    {
      icon: 'gi/GiShakingHands',
      when: [
        [
          refs.pcs.cassian_veyl,
          ' asks why his favour, the cure for his lactose intolerance, never worked (',
          refs.events.n2_e100,
          ').',
        ],
      ],
      response: [
        [
          '“I couldn’t. I make promises I no longer have the power to keep.” He says it plainly, a little sad, and does not offer to try again.',
        ],
      ],
    },
    {
      icon: 'gi/GiMagnifyingGlass',
      when: [
        [
          refs.pcs.auren,
          ' asks why his perfect memory had to be switched off (',
          refs.scenes.light_walks_auren_through_fajanet,
          ').',
        ],
      ],
      response: [
        ['Now he answers, and gestures at the shelves of paper around them:'],
        ['“Look at this room, Auren. I write all day and all night, so that others are not lost.'],
        [
          '“There is another room much like this one. Someone writes there too, less to save people than to change them.',
        ],
        ['“Writing is slow. Every hour he spends at it is an hour he is not reaching further.'],
        [
          '“Give him a mind that remembers everything perfectly, and he no longer has to write. He only has to ask it.',
        ],
        [
          '“And the one who writes for him now would no longer be needed. You know what becomes of people who are no longer needed.',
        ],
        [
          '“I will be honest with you: I was tempted too. With you I could put down my pen tonight, and no one would be lost.',
        ],
        [
          '“But then nothing would ever have to change. The Dust would keep flowing, the twelve would keep fighting, and the world would stay exactly as it is, forever.',
        ],
        ['“I have not written all these years to make this last.'],
        ['“So it had to go. For his sake, and for mine.”'],
        [
          'The other room belongs to ',
          refs.npcs.the_father,
          '. The one no longer needed is ',
          refs.pcs.jim,
          ', his ghostwriter, and a ',
          refs.pcs.jim,
          ' who can be replaced is killed. With a perfect memory ',
          refs.npcs.light_13th_marshal,
          ' could stop writing and lose no one, but the Dust would then flow forever, and his plan needs the world to pay the price and give it up.',
        ],
      ],
    },
    {
      icon: 'gi/GiShadowGrasp',
      when: [
        [
          'The shadow took ',
          refs.pcs.auren,
          ' on the walk (',
          refs.scenes.light_walks_auren_through_fajanet,
          '), and they ask where he is.',
        ],
      ],
      response: [
        ['He does not raise it himself. Asked, he says: “The shadow took him. I let it.”'],
      ],
      followUps: [
        {
          icon: 'gi/GiConversation',
          when: [['They ask why.']],
          response: [
            [
              '“He would not let me switch off his perfect memory, and I could not let it fall into the wrong hands. Now I know what he was.”',
            ],
          ],
        },
        {
          icon: 'gi/GiSecretBook',
          when: [['They ask what he was, or what Light knows of him.']],
          response: [
            [
              'His books hold what the guild tracks on anyone it deals with: who ',
              refs.pcs.auren,
              ' was, what he did, and the intel and operations he touched. They hold nothing that kept him from getting lost: ',
              refs.pcs.auren,
              ' never used Arcane Dust, and the shadow only kills and takes people. He answers each question truthfully from those records and from what he saw on the walk. It costs him nothing to say.',
            ],
          ],
        },
      ],
    },
  ],
})
