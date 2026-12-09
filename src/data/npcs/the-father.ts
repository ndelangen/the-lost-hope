import { refs } from '#/data/generated/refs.ts'
import { create as createNPC } from '#/definitions/npc.ts'

export default createNPC({
  name: 'The Father',
  avatar: '/assets/npcs/the-father-portrait.webp',
  notes: [
    [
      'The secret leader of ',
      refs.organizations.the_eyeless_hand,
      '; his true identity is a closely guarded secret.',
    ],
  ],
  motivations: [
    [
      'He wants ',
      refs.npcs.light_13th_marshal,
      ' to put down the pen. On the day Light stops writing, the memories the Father holds are the only record left in the world, and whoever owns the only memory owns everything. Light does not know this. The party can find it out, and must then convince Light that he cannot carry out his plan yet.',
    ],
    [
      'He fires the green beam from the flying fortress to capture ',
      refs.pcs.jim,
      ' and holds him there. The first beam failed because a ghost cannot be caught that way; the second, at far greater power, took him. The damage it does is an accident of the power needed to take a ghost. On the fortress he had ',
      refs.pcs.jim,
      ' turned back into physical form, and then cut out his tongue, which bore the mark of ',
      refs.npcs.light_13th_marshal,
      '. It is a punishment and a message in one: an insult to ',
      refs.npcs.light_13th_marshal,
      ', and to ',
      refs.pcs.jim,
      ', a bard.',
    ],
    [
      'He cares little about the world. What he cannot afford is for ',
      refs.organizations.the_eyeless_hand,
      ' to be seen as too great a threat to the world order. Enough witnesses clearly saw its symbol at ',
      refs.events.n2_e066,
      ', so that attack is trouble for him, and quite undesirable.',
    ],
    [
      'So right after it he put word down the ranks that a rogue splinter cell razed the city without his approval, to make the Hand look as if it disowns the attack rather than as a danger to the world. Minor operatives such as ',
      refs.npcs.roberto,
      ' repeat it and believe it. It holds because it is half true: ',
      refs.npcs.silas_wren,
      ' did overstep the order he was given.',
    ],
  ],
  background: [
    [
      'He was an adventurer of the ',
      refs.organizations.adventurers_guild,
      ' and a close ally of ',
      refs.npcs.light_13th_marshal,
      ', who trusted him too soon and told him the secret of writing people down. He found a way to change, subtly, how people are reconnected to the material plane: he alters their memories slightly, to align them with his goals.',
    ],
    [
      'He can raise people from the dead easily, through necromancers who work for him. Death is no escape from him, and a deal with those necromancers puts a person under his control, as it did ',
      refs.pcs.fix,
      '.',
    ],
    [
      'He worked out how to take advantage of the way people are kept by being written down. By writing conflicting or subverted thoughts and dreams for a person he can alter their behaviour. If what he writes is too different from who they are, their mind is lost.',
    ],
    [
      'He can only write in people who use Arcane Dust. Someone who has never used it cannot be manipulated this way.',
    ],
    [
      'This is extremely difficult. Knowing how to make which change to a memory, dream or thought so that it causes exactly the intended behaviour, and is accepted by the mind, takes great skill. He has that skill and is actively perfecting it.',
    ],
    [
      '',
      refs.pcs.jim,
      ' was his ghostwriter: the storyteller who knew how to wrap a change in a dream or memory that a mind accepts as its own. That is why the order was to bring him back alive. Being raised from the dead is traumatic and might have altered Jim, and with him the gift.',
    ],
    [
      'What becomes of ',
      refs.pcs.jim,
      ' depends on ',
      refs.pcs.jim,
      '. The Father has prepared a place for him: heir and equal, someone to run it all with him. That is what he wants most, and it only works if ',
      refs.pcs.jim,
      ' joins willingly. If ',
      refs.pcs.jim,
      ' accepts that place, he gets it. If he keeps resisting, he is treated as a tool, kept alive only for his skill, and the moment he can be replaced he is killed.',
    ],
    ['Everything below is working ideas from brainstorming. Not settled.'],
    ['He pushes more drug use to learn more, and in that way rivals Light.'],
    [
      '',
      refs.organizations.the_eyeless_hand,
      ' first dealt in the drug for money. Now the drug empire exists to feed a network of information.',
    ],
    ['He is out to control the whole world.'],
    [
      'Exactly how the rewriting works is not worked out yet. Still open: how far the Hand reaches into the ',
      refs.organizations.marshals_court,
      '.',
    ],
  ],
  memberships: [
    {
      organization: refs.organizations.the_eyeless_hand,
      status: 'active',
      rank: 'Leader',
    },
  ],
  stats: {
    size: 'medium',
    type: 'humanoid',
    cr: '8',
    ac: 16,
    armor: 'studded leather',
    hitDice: '15d8',
    speed: {
      walk: 30,
    },
    scores: {
      str: 11,
      dex: 18,
      con: 14,
      int: 15,
      wis: 14,
      cha: 16,
    },
    saves: {
      dex: 'proficient',
      int: 'proficient',
    },
    skills: {
      acrobatics: 'proficient',
      deception: 'expert',
      perception: 'proficient',
      stealth: 'expert',
    },
    damageResistances: [refs.rules.poison],
    abilities: [
      {
        key: 'evasion',
        name: 'Evasion',
        timing: 'trait',
        icon: 'gi/GiSmokeBomb',
        text: [
          'When a Dexterity save would halve damage, he takes none on a success and half on a failure.',
        ],
      },
      {
        key: 'no-face',
        name: 'A Thousand Faces',
        timing: 'trait',
        icon: 'gi/GiHoodedFigure',
        text: [
          'His true identity is hidden: he appears as whoever the viewer least suspects, and magic that reveals identity fails unless the caster beats ',
          {
            dc: 'cha',
          },
          '.',
        ],
        effects: [],
      },
      {
        key: 'multiattack',
        name: 'Multiattack',
        timing: 'action',
        icon: 'gi/GiPowerLightning',
        intent: 'damage',
        text: [
          'Three ',
          {
            ability: 'hand-blade',
          },
          ' attacks.',
        ],
      },
      {
        key: 'hand-blade',
        name: 'Eyeless Blade',
        timing: 'action',
        icon: 'gi/GiDaggerRose',
        intent: 'damage',
        attack: {
          kind: 'melee',
          ability: 'dex',
          damage: [
            {
              dice: '1d6',
              type: refs.rules.piercing,
              addModifier: true,
            },
            {
              dice: '3d6',
              type: refs.rules.poison,
            },
          ],
        },
      },
      {
        key: 'poison-dart',
        name: 'Poison Dart',
        timing: 'action',
        icon: 'gi/GiThrownDaggers',
        intent: 'damage',
        attack: {
          kind: 'ranged',
          ability: 'dex',
          range: [30, 120],
          damage: [
            {
              dice: '1d4',
              type: refs.rules.piercing,
              addModifier: true,
            },
            {
              dice: '3d6',
              type: refs.rules.poison,
            },
          ],
        },
      },
      {
        key: 'vanish',
        name: 'Vanish',
        timing: 'bonus action',
        icon: 'gi/GiInvisible',
        text: [
          'Takes the ',
          refs.rules.hide,
          ' or ',
          refs.rules.disengage,
          ' action; in dim light he becomes ',
          refs.rules.invisible,
          ' until he attacks.',
        ],
        effects: [],
      },
    ],
    source: {
      adaptedFrom: ['srd-2024_assassin'],
      changes:
        'The secret leader of the Eyeless Hand: SRD assassin numbers with a hidden identity.',
    },
  },
})
