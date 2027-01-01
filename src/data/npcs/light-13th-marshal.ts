import { refs as libraryRefs } from '#/data/generated/library-refs.ts'
import { refs } from '#/data/generated/refs.ts'
import { create as createNPC } from '#/definitions/npc.ts'

export default createNPC({
  name: 'Light 13th Marshal',
  avatar: '/assets/npcs/light-13th-marshal-portrait.webp',
  location: refs.locations.fajanet_guildhall,
  species: 'unknown',
  notes: [
    [
      'Leader of the ',
      refs.organizations.adventurers_guild,
      ' in ',
      refs.locations.fajanet,
      "; the party's main quest-giver.",
    ],
    ['The price of the one favor he grants each new recruit is unstated.'],
    ['He is one of the thirteen world governors and holds the formal rank of 13th Marshal.'],
    ['He has an enormous amount of paperwork to do and never sleeps.'],
  ],
  motivations: [
    [
      'He wants the loss to stop, and he knows he cannot keep his work up. His plan is to put down the pen. When he stops writing, the true cost lands on everyone at once: a huge part of the world is lost, and what remains is forced to give up shadow. He has tried everything else with earlier parties, and he believes this is the only way left.',
    ],
    [
      'That is why he recruits adventurers all over the world through the ',
      refs.organizations.adventurers_guild,
      '. When he stops, its members are meant to be the hope that is still standing.',
    ],
    [
      'Until then he spreads his influence slowly and carefully, and he keeps the other twelve marshals fighting each other just enough. None of them may win outright. If too many unite, or too many are destroyed, their attention falls on him again. The infighting drives up the use of Arcane Dust, so his workload only ever grows.',
    ],
    [
      'At the end of it he wants the world rid of the Dust that feeds war and mind control, the leak near ',
      refs.locations.fajanet,
      ' closed so it stops taking people, and then, finally, rest, and to enjoy the world again.',
    ],
    [
      'He also wants to break the world out of its stagnation. Since the Second Great War the world has been stuck: the twelve marshals hold it, and everything runs on Arcane Dust, so nobody needs to invent anything new. Freed from the twelve and from the Dust, the world can enter a new era of innovation.',
    ],
    [
      'He does not know what that future will look like, and he does not want to decide it. He only believes variation will help: held still under one rule for so long, a released world will scatter outward and diversify. (The DM’s touchstone is the end of the God Emperor’s rule in Dune.)',
    ],
    [
      'He cannot tell adventurers to stay away from the fuel and the drug, because the warning would raise suspicion. He accepts that some of them will be lost too.',
    ],
  ],
  background: [
    [
      'Only he can establish portals: the links between guildhall booths, and the portals that drop Arcane Dust to the marshals.',
    ],
    [
      'Writing is remembering. He records every use of shadow fuel and Arcane Dust. If he remembers, the users remember, and what he has written down is not lost. That is the paperwork, and it is why he never sleeps.',
    ],
    [
      'Writing someone down reconnects them to the material plane. Doing it properly is a special, unique craft that only he knows. Someone can do some of it by accident: the ex-navy men of ',
      refs.locations.rustmoor,
      ' keep logbooks without knowing why it helps.',
    ],
    [
      'Every moment he is not writing is lost for good. Each meeting where he has to talk is paid for by someone else, with their memories and their sense of self, and it makes the work of ',
      refs.npcs.the_father,
      ' easier. He warns every party at the start of a meeting that the conversation has a price they are not paying. He keeps no secrets from a recruited party, so he says who pays as soon as they ask directly: what he is always writing, or what happens while he is not writing.',
    ],
    [
      'Arcane Dust comes only from ',
      refs.locations.fajanet,
      ', where ',
      refs.npcs.gnome_dust_harvesters,
      ' gather it, and he supplies it to the other twelve marshals, and to no one else. That is the deal. Stopping at once is impossible. He tried to stop production before: enough marshals united against him that his land and people were invaded, and he had to concede. Now he supplies it as they demand. Only ',
      refs.npcs.the_1st_marshal,
      ' refuses her share.',
    ],
    [
      'The rest fuel their war machines with it and fight each other. They see him as a thing that has to go on but must never grow too strong. He may not go wherever he wants, and their use of the Dust floods him with more records than he can keep.',
    ],
    [
      'He is not allowed to hold land. After the invasion his land was taken from him in plain view, and the public believes all of it is gone. In truth he keeps one small sliver, ',
      refs.locations.fajanet,
      ', only because the twelve could not agree how to divide it, how to enforce the ban, or who would answer for the shadow if they took it. Few people even know Fajanet exists. So the rumours are mostly true: what the world sees and what is real differ only by that sliver.',
    ],
    [
      'He is a necromancer: very long-lived, but mortal. He uses his necromancy for one thing above all, holding back the negative energy at the rift, and that skill is the only reason the twelve keep him alive. He is no conqueror and has no undead army. He can also bring his adventurers back from the dead. Regulating the rift slowly wears him out, which gives him an end-date: a day when he cannot go on. His power is already growing thin.',
    ],
    [
      'He does not grant the favours of his recruits with magic. He grants them by having other adventurers do them, so in a sense the whole ',
      refs.organizations.adventurers_guild,
      ' is helping each other. The harder a favour is, the longer it takes. This is a plot reveal: the players do not know it yet.',
    ],
    [
      'He is the weakest of the thirteen marshals, and the twelve have already beaten him once, in the invasion. They keep him alive only because he regulates the rift: the thin place at ',
      refs.locations.fajanet,
      ' where the Entropy Plane leaks through. He threatens that if he dies, one of two things happens: the rift opens and the shadow spreads over their lands, or the Dust stops, because only he holds the leak steady and only he can open the portals that deliver it. They cannot be sure which. Neither is acceptable to any marshal, though some care more than others, and for different reasons.',
    ],
    [
      'Corruption among the marshals is rampant and open. A secondary market in Dust exists, and there is nothing he can do about it.',
    ],
    [
      'Only people who use Arcane Dust can be changed through writing. It never occurred to him that writing could be used to change a person until ',
      refs.npcs.the_father,
      ' worked it out. He has neither the skill nor the wish to practise it, and he does not want it to be how this ends. Under his workload he does make the occasional mistake in what he writes.',
    ],
    [
      'He is not really powerful enough for this. He no longer has the power to keep even the promises he makes to his adventurers.',
    ],
    [
      'He told ',
      refs.pcs.cassian_veyl,
      ', and nobody else, that he is a necessary evil. When he said it is not recorded yet, so it has no event. He meant four things.',
    ],
    [
      'He makes the harm sustainable. Because he records the loss, the fuel and the drug cost people less than they should, so the world never has to stop using them. Without him millions would be lost at once. With him it never ends.',
    ],
    [
      'He cannot keep up, so he chooses. Whatever he does not get to is lost, and he decides who is remembered. He lets go of the people nobody will miss.',
    ],
    [
      'What he remembers, he holds. Someone whose self survives in his files partly belongs to him. That is the weight behind his favours and contracts.',
    ],
    [
      'He made ',
      refs.npcs.the_father,
      '. The Father was an adventurer of the guild and a close ally. Light trusted him too soon and told him the secret of writing people down, and he turned it into a weapon.',
    ],
    [
      'When the party asked him about the tentacles and the compelling voices of their first night in ',
      refs.locations.fajanet,
      ' (',
      refs.events.n2_e025,
      '), he said he had no idea what they meant. That was a lie: the test is whether adventurers come back to him with questions, and ask them to understand, not just to know. So he gives new recruits no answers.',
    ],
  ],
  memberships: [
    {
      organization: refs.organizations.adventurers_guild,
      status: 'active',
      rank: 'Guildmaster',
    },
    {
      organization: refs.organizations.marshals_court,
      status: 'active',
      rank: '13th Marshal',
    },
  ],
  stats: {
    size: 'medium',
    type: 'humanoid',
    cr: '14',
    ac: 16,
    armor: 'mage armor',
    hitDice: '34d8',
    speed: {
      walk: 30,
    },
    scores: {
      str: 10,
      dex: 16,
      con: 12,
      int: 22,
      wis: 20,
      cha: 16,
    },
    saves: {
      con: 'proficient',
      int: 'proficient',
      wis: 'proficient',
    },
    skills: {
      arcana: 'expert',
      history: 'proficient',
      insight: 'expert',
    },
    senses: {
      truesight: 60,
    },
    damageResistances: [refs.rules.necrotic],
    abilities: [
      {
        key: 'marshals-authority',
        name: 'Marshal’s Authority',
        timing: 'trait',
        icon: 'gi/GiScrollUnfurled',
        text: [
          'Can’t be ',
          refs.rules.charmed,
          ' or ',
          refs.rules.frightened,
          '. A creature that has signed one of his contracts has ',
          refs.rules.disadvantage,
          ' on saves against his abilities.',
        ],
        effects: [],
      },
      {
        key: 'magic-resistance',
        name: 'Magic Resistance',
        timing: 'trait',
        icon: 'gi/GiEnergyShield',
        text: [refs.rules.advantage, ' on saving throws against spells and other magical effects.'],
      },
      {
        key: 'legendary-resistance',
        name: 'Legendary Resistance',
        timing: 'trait',
        icon: 'lucide/Shield',
        text: ['If he fails a ', refs.rules.saving_throw, ', he can choose to succeed instead.'],
        uses: 2,
        recharge: 'Long rest',
      },
      {
        key: 'multiattack',
        name: 'Multiattack',
        timing: 'action',
        icon: 'gi/GiWizardStaff',
        intent: 'damage',
        text: [
          'Three ',
          {
            ability: 'necrotic-burst',
          },
          ' attacks. He can replace one of them with ',
          {
            ability: 'blight',
          },
          '.',
        ],
      },
      {
        key: 'necrotic-burst',
        name: 'Necrotic Burst',
        timing: 'action',
        icon: 'gi/GiShadowGrasp',
        intent: 'damage',
        attack: {
          kind: 'ranged',
          ability: 'int',
          range: [120, 120],
          damage: [
            {
              dice: '3d10',
              type: refs.rules.necrotic,
              addModifier: true,
            },
          ],
        },
      },
      {
        key: 'blight',
        name: 'Blight',
        timing: 'action',
        icon: 'gi/GiDeathSkull',
        intent: 'damage',
        save: {
          ability: 'con',
          dc: 'int',
          target: { creatures: 1, range: 30 },
          onFail: { damage: [{ dice: '8d8', type: refs.rules.necrotic }] },
          onSuccess: 'half',
        },
      },
      {
        key: 'circle-of-death',
        name: 'Circle of Death',
        timing: 'action',
        icon: 'gi/GiSkullCrossedBones',
        intent: 'damage',
        save: {
          ability: 'con',
          dc: 'int',
          target: { area: { shape: refs.rules.sphere, size: 60 }, range: 150 },
          onFail: { damage: [{ dice: '8d8', type: refs.rules.necrotic }] },
          onSuccess: 'half',
        },
        uses: 1,
        recharge: 'Long rest',
      },
      {
        key: 'return-from-death',
        name: 'Return from Death',
        timing: 'action',
        icon: 'lucide/HeartPulse',
        intent: 'healing',
        text: [
          'He touches one of his adventurers who died within the last minute. The adventurer returns to life with 1 ',
          refs.rules.hit_points,
          '.',
        ],
        uses: 1,
        recharge: 'Long rest',
      },
      {
        key: 'grant-a-favour',
        name: 'Grant a Favour',
        timing: 'bonus action',
        icon: 'gi/GiScrollUnfurled',
        intent: 'healing',
        text: [
          'One creature within 60 ft. under contract with him regains 2d8 HP or ends one condition.',
        ],
      },
      {
        key: 'protective-magic',
        name: 'Protective Magic',
        timing: 'reaction',
        icon: 'gi/GiShieldReflect',
        text: [
          'He casts ',
          libraryRefs.spells.counterspell,
          ' or ',
          libraryRefs.spells.shield,
          ' in response to its trigger.',
        ],
        uses: 3,
        recharge: 'Long rest',
      },
    ],
    source: {
      adaptedFrom: ['srd-2024_archmage'],
      changes:
        'A long-lived but fading necromancer, the weakest of the thirteen marshals in land, army and influence, but personally close to a Necromancer Archmage (Arcana Unleashed, CR 15), pulled down to CR 14: fewer hit points, three bursts and a 6th-level Circle of Death. Necrotic instead of force bursts, and no undead to command or create (he has no army). His strength goes into holding the rift, so he keeps only two Legendary Resistances and a weaker Grant a Favour. He can bring one of his adventurers back from death once a day. His true species is unknown.',
    },
  },
})
