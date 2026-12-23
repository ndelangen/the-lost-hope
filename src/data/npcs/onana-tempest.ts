import { refs as libraryRefs } from '#/data/generated/library-refs.ts'
import { refs } from '#/data/generated/refs.ts'
import { create as createNPC } from '#/definitions/npc.ts'

export default createNPC({
  name: 'Onana Tempest',
  avatar: '/assets/npcs/onana-tempest-portrait.webp',
  location: refs.locations.onana_tempest_s_estate,
  species: 'Air Genasi',
  memberships: [
    { organization: refs.organizations.tempest_family, status: 'active', rank: 'Family member' },
  ],
  notes: [
    [
      'A merchant and dungeon owner who introduces himself as the youngest of his siblings. He prefers conducting business openly.',
    ],
  ],
  motivations: [
    [
      'A true ally of ',
      refs.npcs.light_13th_marshal,
      ', all the more since the raid on his fleet.',
    ],
    [
      'He observed the party because ',
      refs.npcs.light_13th_marshal,
      ' asked him to, and what he asked them in ',
      refs.events.n2_e219,
      ' was asked on Light’s behalf. He reports their answers back and thinks they may be ready for Light’s test.',
    ],
    [
      'He sees potential in the party: they recovered his cruiser and still exercise their own judgment. He asked them to seek ',
      refs.npcs.light_13th_marshal,
      ' for the rest of their reward.',
    ],
  ],
  stats: {
    size: 'medium',
    type: 'humanoid',
    cr: '5',
    ac: 15,
    armor: 'breastplate',
    hitDice: '9d8',
    speed: {
      walk: 35,
    },
    scores: {
      str: 10,
      dex: 16,
      con: 14,
      int: 14,
      wis: 12,
      cha: 17,
    },
    saves: { dex: 'proficient', cha: 'proficient' },
    skills: {
      deception: 'proficient',
      insight: 'proficient',
      persuasion: 'expert',
    },
    senses: {
      darkvision: 60,
    },
    damageResistances: [refs.rules.lightning],
    spellSlots: [4, 3, 3, 3, 1],
    abilities: [
      {
        key: 'unending-breath',
        name: 'Unending Breath',
        timing: 'trait',
        icon: 'gi/GiTornado',
        text: [
          'Can hold his breath indefinitely and is resistant to ',
          refs.rules.lightning,
          ' damage.',
        ],
      },
      {
        key: 'spellcasting',
        name: 'Spellcasting',
        timing: 'trait',
        icon: 'gi/GiConversation',
        text: [
          'A 9th-level bard who works with words and deals, not songs. Spell save ',
          { dc: 'cha' },
          '. He casts any of his spells from any slot of its level or higher. ',
          { ability: 'message' },
          ', ',
          { ability: 'minor-illusion' },
          ' and ',
          { ability: 'vicious-mockery' },
          ' are cantrips: they cost no slot. Only one ',
          refs.rules.concentration,
          ' spell at a time: ',
          { ability: 'silence' },
          ', ',
          { ability: 'detect-thoughts' },
          ' or ',
          { ability: 'mislead' },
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
          'Two ',
          {
            ability: 'rapier',
          },
          ' attacks.',
        ],
      },
      {
        key: 'rapier',
        name: 'Rapier',
        timing: 'action',
        icon: 'gi/GiDaggerRose',
        intent: 'damage',
        attack: {
          kind: 'melee',
          ability: 'dex',
          damage: [
            {
              dice: '1d8',
              type: refs.rules.piercing,
              addModifier: true,
            },
          ],
        },
      },
      {
        key: 'gust',
        name: 'Gust',
        timing: 'action',
        icon: 'gi/GiWindHole',
        save: {
          ability: 'str',
          dc: 'cha',
          target: { creatures: 1, range: 30 },
          onFail: {
            also: [{ effect: 'knocked-prone' }, 'It is pushed 15 ft. away before it falls.'],
          },
        },
        effects: [
          {
            key: 'knocked-prone',
            name: 'Knocked prone',
            lands: { on: 'failed-save' },
            conditions: [refs.rules.prone],
            lasts: { kind: 'until-removed' },
          },
        ],
      },
      {
        key: 'business-is-business',
        name: 'Business Is Business',
        timing: 'bonus action',
        icon: 'gi/GiMoneyStack',
        text: ['Offers a deal.'],
        effects: [
          {
            key: 'charmed-by-deal',
            name: 'Charmed by a deal',
            lands: { on: 'failed-save' },
            conditions: [refs.rules.charmed],
            lasts: { kind: 'until', text: ['it takes damage'] },
          },
        ],
        save: {
          ability: 'wis',
          dc: 'cha',
          target: { creatures: 1, range: 30, which: 'that can hear him' },
          onFail: { also: [{ effect: 'charmed-by-deal' }] },
        },
        uses: 1,
        recharge: 'Recharge 5–6',
      },
      {
        key: 'zone-of-truth',
        name: 'Zone of Truth',
        timing: 'action',
        icon: 'gi/GiCrystalBall',
        text: [
          'The zone lasts 10 minutes. A creature rolls when it enters the zone or starts its turn in it.',
        ],
        save: {
          ability: 'cha',
          dc: 'cha',
          target: { area: { shape: refs.rules.sphere, size: 10 }, range: 60 },
          onFail: {
            also: [
              'It cannot tell a deliberate lie while it is in the zone. It can still stay silent or dodge the question. He knows whether each creature failed.',
            ],
          },
        },
        slotSpell: libraryRefs.spells.zone_of_truth,
        effects: [],
      },
      {
        key: 'detect-thoughts',
        name: 'Detect Thoughts',
        timing: 'action',
        icon: 'gi/GiTelepathy',
        text: [
          'For 1 minute (',
          refs.rules.concentration,
          ') he reads the surface thoughts of one creature within 30 ft. No save, and it does not notice. As an action he can switch to another creature, or use Probe Mind on the one he is reading.',
        ],
        slotSpell: libraryRefs.spells.detect_thoughts,
      },
      {
        key: 'probe-mind',
        name: 'Probe Mind',
        timing: 'action',
        icon: 'gi/GiBrain',
        text: [
          'Only while Detect Thoughts is running. He pushes past the surface thoughts of the creature he is reading. It feels the probe whether it fails or not, and a success ends Detect Thoughts.',
        ],
        save: {
          ability: 'wis',
          dc: 'cha',
          target: { creatures: 1, range: 30 },
          onFail: {
            also: [
              'He learns its reasoning, its emotional state, and whatever looms large in its mind.',
            ],
          },
        },
        effects: [],
      },
      {
        key: 'silence',
        name: 'Silence',
        timing: 'action',
        icon: 'gi/GiSilence',
        text: [
          'Chooses a point up to 120 ft. away. For up to 10 minutes (',
          refs.rules.concentration,
          ') no sound can be made within 20 ft. of that point (a ',
          refs.rules.sphere,
          '), and no sound passes through it. A creature fully inside is ',
          refs.rules.deafened,
          ' and immune to ',
          refs.rules.thunder,
          ' damage. It cannot cast a spell that needs spoken words, which is most spells. Nobody rolls anything: a creature gets out of it by walking out of the area.',
        ],
        slotSpell: libraryRefs.spells.silence,
        effects: [],
      },
      {
        key: 'vicious-mockery',
        name: 'Vicious Mockery',
        timing: 'action',
        icon: 'gi/GiJesterHat',
        intent: 'damage',
        save: {
          ability: 'wis',
          dc: 'cha',
          target: { creatures: 1, range: 60, which: 'he can see or hear' },
          onFail: {
            damage: [{ dice: '2d6', type: refs.rules.psychic }],

            also: [{ effect: 'mocked' }],
          },
        },
        effects: [
          {
            key: 'mocked',
            name: 'Mocked',
            lands: { on: 'failed-save' },
            text: [
              'It has ',
              refs.rules.disadvantage,
              ' on the next attack roll it makes before the end of its next turn.',
            ],
            lasts: { kind: 'turn', boundary: 'end', whose: 'target' },
          },
        ],
      },
      {
        key: 'dispel-magic',
        name: 'Dispel Magic',
        timing: 'action',
        icon: 'gi/GiBreakingChain',
        text: [
          'Chooses one creature, object or magical effect up to 120 ft. away. Every spell of 3rd level or lower on it ends, or of the slot’s level when he uses a bigger one. For each stronger spell he rolls d20 ',
          { mod: 'cha' },
          ' against 10 + that spell’s level, and the spell ends if he matches or beats it.',
        ],
        slotSpell: libraryRefs.spells.dispel_magic,
      },
      {
        key: 'dimension-door',
        name: 'Dimension Door',
        timing: 'action',
        icon: 'gi/GiTeleport',
        text: [
          'Teleports to a spot up to 500 ft. away that he can see, or that he names by distance and direction, such as “200 feet straight up”. He can bring one willing creature of his size or smaller that stands next to him. If the spot is already taken, he and anyone he brought take 4d6 ',
          refs.rules.force,
          ' damage and stay where they were.',
        ],
        slotSpell: libraryRefs.spells.dimension_door,
      },
      {
        key: 'mislead',
        name: 'Mislead',
        timing: 'action',
        icon: 'gi/GiTwoShadows',
        text: [
          'He turns ',
          refs.rules.invisible,
          ' and an illusory double of him appears where he stands, for up to 1 hour (',
          refs.rules.concentration,
          '). On his turn he can use his action to move the double up to ',
          { speed: 'walk', times: 2 },
          ' and make it gesture, speak and behave as he likes. He sees and hears through the double as if he stood where it is. His invisibility ends as soon as he attacks, deals damage or casts a spell; the double stays.',
        ],
        slotSpell: libraryRefs.spells.mislead,
        effects: [],
      },
      {
        key: 'message',
        name: 'Message',
        timing: 'action',
        icon: 'gi/GiHumanEar',
        text: [
          'Points at one creature up to 120 ft. away and whispers a message that only it hears. It can whisper back, and only he hears the reply. It works through a wall if he knows the creature is behind it, but not through 1 ft. of stone, metal or wood, or through magical silence.',
        ],
      },
      {
        key: 'minor-illusion',
        name: 'Minor Illusion',
        timing: 'action',
        icon: 'gi/GiHeatHaze',
        text: [
          'Makes a sound, or a still image of an object, appear up to 30 ft. away for 1 minute. The image is no larger than 5 ft. on a side and has no sound, light or smell; the sound can be anything from a whisper to a scream. Anything that touches the image passes through it, which gives it away. A creature that uses its action to ',
          refs.rules.study,
          ' it sees through it on an Intelligence (',
          refs.rules.investigation,
          ') check against ',
          { dc: 'cha' },
          '.',
        ],
        effects: [],
      },
      {
        key: 'comprehend-languages',
        name: 'Comprehend Languages',
        timing: 'action',
        icon: 'gi/GiScrollUnfurled',
        text: [
          'For 1 hour he understands the literal meaning of any language he hears or sees signed. He also understands writing he is touching, at about 1 minute a page. It does not decode ciphers or secret messages, and it does not let him speak the language.',
        ],
        slotSpell: libraryRefs.spells.comprehend_languages,
      },
      {
        key: 'identify',
        name: 'Identify',
        timing: 'action',
        icon: 'gi/GiMagnifyingGlass',
        text: [
          'Takes 1 minute of touching an object, so not in a fight. He learns what a magic item does, how to use it, whether it needs attunement and how many charges it has. He also learns which spells are on the object, or on a creature if he touches a creature instead.',
        ],
        slotSpell: libraryRefs.spells.identify,
      },
      {
        key: 'sending',
        name: 'Sending',
        timing: 'action',
        icon: 'gi/GiRaven',
        text: [
          'Sends a message of 25 words or fewer to a creature he has met or had described to him, at any distance. The creature hears it in its mind, knows it is him, and can answer at once in 25 words or fewer. To a creature on another plane of existence there is a 5 percent chance it does not arrive.',
        ],
        slotSpell: libraryRefs.spells.sending,
      },
      {
        key: 'tongues',
        name: 'Tongues',
        timing: 'action',
        icon: 'gi/GiTongue',
        text: [
          'Touches a creature. For 1 hour it understands every spoken or signed language it hears or sees. When it speaks, any creature that knows at least one language and can hear it understands what it says.',
        ],
        slotSpell: libraryRefs.spells.tongues,
      },
      {
        key: 'parry',
        name: 'Parry',
        timing: 'reaction',
        icon: 'lucide/Shield',
        text: [
          'Adds 2 to his AC against one melee attack that would hit him, while holding a weapon.',
        ],
      },
    ],
    source: {
      adaptedFrom: ['srd-2024_noble'],
      changes:
        'An air genasi merchant and dungeon owner: a noble raised to a 9th-level bard, with wind tricks and a bard’s spells written out as abilities. Challenge 5 for the higher spell slots.',
    },
  },
})
