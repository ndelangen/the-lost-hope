import { refs } from '#/data/generated/refs.ts'
import { create as createScene } from '#/definitions/scene.ts'

export default createScene({
  name: 'Hex is waiting',
  location: refs.locations.rustmoor_guildhall_main_hall,
  illustrations: ['/assets/scenes/hex-loses-patience.webp'],
  npcs: [refs.npcs.hex, refs.npcs.sneeve],
  setup: [
    [
      refs.npcs.hex,
      ' is facilitating the construction of the guildhall the party goes to on the advice of ',
      refs.npcs.onana_tempest,
      ' in ',
      refs.scenes.onana_sends_the_party_on,
      '. They have been members for a while and still have not asked ',
      refs.npcs.light_13th_marshal,
      ' a single hard question.',
    ],
    [
      'The guildhall is up and its job board is out, but its booth has no standing connection to ',
      refs.locations.fajanet,
      ' yet: establishing the portal is something only ',
      refs.npcs.light_13th_marshal,
      ' can do, and he is a very, very busy person. ',
      refs.vehicles.the_flying_whale,
      ', the ship of ',
      refs.npcs.sylvia,
      ', is in ',
      refs.locations.rustmoor,
      ' too.',
    ],
    [
      'It is the party’s second day in ',
      refs.locations.rustmoor,
      ', the day after the full moon. After a long stretch of being steered, this day is theirs: they pick what they want to do, and side jobs off ',
      refs.scenes.the_rustmoor_job_board,
      ' are welcome. Whenever they come back to the guildhall, ',
      refs.npcs.hex,
      ' is there, and is surprised they still have not asked ',
      refs.npcs.light_13th_marshal,
      ' anything. ',
      refs.pcs.auren,
      ' is with them again: after ',
      refs.scenes.light_walks_auren_through_fajanet,
      ', ',
      refs.npcs.light_13th_marshal,
      ' sent him back through the booth at dawn.',
    ],
    [
      'The mood of ',
      refs.npcs.hex,
      ' is your dial. By default it is amused surprise, never a telling-off for doing side jobs. Turn it up toward frustration only when the players are drifting and asking “what are we supposed to do?”.',
    ],
    [
      'What the party does not know is in the motivations of ',
      refs.npcs.hex,
      ' and the background of the ',
      refs.organizations.adventurers_guild,
      '. ',
      refs.npcs.hex,
      ' was let in only recently, remembers standing where the party stands now, and may not explain anything.',
    ],
  ],
  beats: [
    {
      title: 'Back at the guildhall',
      lines: [
        {
          do: [
            [
              refs.npcs.hex,
              ' is in the main hall when the party comes back. ',
              refs.npcs.sneeve,
              ' is running errands around them.',
            ],
          ],
        },
      ],
    },
    {
      title: 'Why are you not asking?',
      lines: [
        {
          do: [
            [
              refs.npcs.hex,
              ' listens to the party talk about their day, and finally has to say something, more amused than annoyed.',
            ],
          ],
        },
        {
          speaker: refs.npcs.hex,
          say: [
            ['How are you still not asking questions?'],
            [
              'You must have heard by now that ',
              refs.npcs.light_13th_marshal,
              ' is not allowed to have land, and can’t travel. Not one of you has wondered why?',
            ],
            ['Do you think the adventurers’ guild is all there is?'],
          ],
        },
        {
          note: [
            [
              'Turn the dial up only if the players are asking “what are we supposed to do?”. Then ',
              refs.npcs.hex,
              ' loses some of the amusement and adds:',
            ],
          ],
        },
        {
          speaker: refs.npcs.hex,
          say: [['Are you blind, deaf or dumb? Or all of the above?']],
        },
        {
          note: [
            [
              'That is all the help they get. The lines hand them their first questions; let them pick them up themselves.',
            ],
          ],
        },
      ],
      outcomes: [
        {
          icon: 'gi/GiConversation',
          when: [['They ask ', refs.npcs.hex, ' what is really going on.']],
          response: [
            [
              refs.npcs.hex,
              ' shakes their head: it is not theirs to tell, and they would not be believed anyway. “Ask him. He is waiting for you to.”',
            ],
          ],
        },
        {
          icon: 'gi/GiPathDistance',
          when: [['They decide to go and ask.']],
          response: [
            [
              'From this guildhall the way to ask is the booth, and it opens only when ',
              refs.npcs.light_13th_marshal,
              ' establishes the portal. The moment the party is determined to go and see him, the booth opens, just for them. Run ',
              refs.scenes.questions_for_light,
              '.',
            ],
          ],
        },
        {
          icon: 'gi/GiPointing',
          when: [
            [
              'They come back from ',
              refs.scenes.questions_for_light,
              ' having wasted their questions, or ask ',
              refs.npcs.hex,
              ' what they should ask.',
            ],
          ],
          response: [
            [
              refs.npcs.hex,
              ' still will not explain anything, but gives tips on what to ask: “Ask him what he is always writing. Then ask what happens when he stops.” “Ask why he cannot leave.” “Ask if the guild is all there is.” “Ask why he does not just stop.” One or two tips at a time, never the answers.',
            ],
          ],
        },
        {
          icon: 'gi/GiShrug',
          when: [['They laugh it off, or take offence.']],
          response: [
            [
              refs.npcs.hex,
              ' shrugs and lets it go. The questions stay with the party, and ',
              refs.npcs.light_13th_marshal,
              ' keeps waiting.',
            ],
          ],
        },
      ],
    },
  ],
})
