import { refs } from '#/data/generated/refs.ts'
import { create as createArc } from '#/definitions/arc.ts'

export default createArc({
  name: 'The weapon that woke up',
  icon: 'gi/GiMechaHead',
  direction: [['Can a machine built to obey rid the world of its masters?']],
  notes: [
    [
      'Not a revenge arc: his own master, ',
      refs.npcs.magister_orrin_valdrek,
      ', is already dead. There are other masters: ',
      refs.npcs.the_11th_marshal,
      ', whose people call it master, and the twelve marshals who hold the world still. It runs alongside what ',
      refs.npcs.light_13th_marshal,
      ' wants.',
    ],
    [
      'His backstory lives on ',
      refs.pcs.auren,
      '. The war he fought in is the Second Great War between the dwarves and the elves.',
    ],
    [
      refs.pcs.auren,
      ' cannot consume Arcane Dust, so his own memories are safe. The danger is his perfect memory: he could store an endless amount of other people’s memories and work out what to change in them even better than ',
      refs.pcs.jim,
      '. That would make ',
      refs.pcs.jim,
      ' replaceable to ',
      refs.npcs.the_father,
      ', who would then have him killed. ',
      refs.npcs.light_13th_marshal,
      ' is giving ',
      refs.pcs.jim,
      ' another chance at escape, and at a life after ',
      refs.npcs.the_father,
      ' is defeated, which is why the perfect memory has to go.',
    ],
    [
      'Working idea from brainstorming, not settled: his master and ',
      refs.npcs.light_13th_marshal,
      ' may have learned their craft from the same source, since both write on a body to change who owns it.',
    ],
  ],
  plots: [
    {
      name: 'A pilot for the flying ship',
      hook: [
        [refs.pcs.auren, ' has joined the party’s expedition. What help does he want from them?'],
      ],
      npcs: [refs.npcs.esia],
      events: [refs.events.n2_e179, refs.events.n2_e213, refs.events.n2_e214, refs.events.n2_e218],
      notes: [
        [
          refs.pcs.auren,
          ' delivered and piloted ',
          refs.vehicles.little_purple,
          ', joined the expedition, and said he had followed stolen Hand records to ',
          refs.pcs.jim,
          '. His unrevealed backstory remains private.',
        ],
      ],
    },
    {
      name: 'The marks on his plating',
      hook: [
        [
          'Elves recognise dwarven war markings. ',
          refs.pcs.swift_starblade,
          ' is a half-elf, and ',
          refs.locations.greenhollow,
          ' did not survive that war. Was ',
          refs.pcs.auren,
          ' there? Do not answer it. Let the two players find out together.',
        ],
      ],
      notes: [
        [
          'Open, to circle back to: was ',
          refs.pcs.auren,
          ', when he was still only a war machine, responsible for destroying ',
          refs.locations.greenhollow,
          '? And does ',
          refs.pcs.swift_starblade,
          ' even care at this point?',
        ],
      ],
    },
    {
      name: 'The master’s remnants',
      hook: [
        [
          'Other constructs built by ',
          refs.npcs.magister_orrin_valdrek,
          ' may still be bound and still obeying. Each one he finds is someone awake behind their own eyes. ',
          refs.locations.foundry_nine,
          ' is where the trail starts.',
        ],
      ],
      notes: [
        [
          'Working idea, not settled: the mark or signature of ',
          refs.npcs.magister_orrin_valdrek,
          ' keeps turning up on things the party finds. The arc behind it is not decided yet.',
        ],
      ],
      npcs: [refs.npcs.magister_orrin_valdrek],
    },
    {
      name: 'The elf who freed him',
      hook: [
        [
          'Why would ',
          refs.npcs.aeliana,
          ', an elf, free a dwarven war machine, and where is she now?',
        ],
      ],
      notes: [['The DM would like the party to meet her during this campaign.']],
      npcs: [refs.npcs.aeliana],
    },
    {
      name: 'The name he was given to serve',
      hook: [
        [
          'His enemies call him the Iron Warden. His old designation, KHAZ-THUR, is written in Dwarvish on his own back. An innocent bystander dwarf happens to read it aloud. Then see how his player reacts.',
        ],
      ],
    },
    {
      name: 'Runes and the tattoo',
      hook: [
        [
          'His master carved a record into his body to take his will. The tattoo of the ',
          refs.organizations.adventurers_guild,
          ' is a record on the body that protects it. Show ',
          refs.npcs.light_13th_marshal,
          ' taking a close interest in the shattered runes on his core.',
        ],
      ],
    },
    {
      name: 'A walk before sunset',
      hook: [
        [
          refs.npcs.light_13th_marshal,
          ' knows what ',
          refs.pcs.auren,
          ' once was. He does not know what he is now, and means to find out before dark.',
        ],
        [
          'An avenger, a liberator, an adventurer, or a man again? ',
          refs.npcs.light_13th_marshal,
          ' asks, and offers ',
          refs.pcs.auren,
          ' a way to reclaim his humanity.',
        ],
        [
          'Becoming more human again is an arc to offer the player, who may refuse it. Refusing brings conflict with ',
          refs.npcs.light_13th_marshal,
          '. The first thing that has to go is the perfect memory.',
        ],
      ],
      notes: [
        [
          'If ',
          refs.pcs.auren,
          ' wins the duel over his perfect memory, he keeps it and ',
          refs.npcs.light_13th_marshal,
          ' does not trust him with it. The danger from ',
          refs.npcs.the_father,
          ' then stays open.',
        ],
        [
          'Not worked out yet: if the player takes up the arc of becoming more human, the DM wants pointers on how to make that happen.',
        ],
      ],
      npcs: [refs.npcs.magister_orrin_valdrek],
      scene: refs.scenes.light_walks_auren_through_fajanet,
    },
  ],
})
