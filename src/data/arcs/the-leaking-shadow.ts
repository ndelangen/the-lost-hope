import { refs } from '#/data/generated/refs.ts'
import { create as createArc } from '#/definitions/arc.ts'

export default createArc({
  name: 'The leaking shadow',
  icon: 'gi/GiBottledShadow',
  direction: [
    [
      'Why is the world this way? Shadow from the ',
      refs.locations.shadow_realm,
      ' is leaking into it, and everyone with power lives off the leak.',
    ],
    [
      'Pillar: shadow leaks into the world at ',
      refs.locations.fajanet,
      ' and settles as Arcane Dust, both the fuel and the drug, so every flight and every high is paid for with someone’s memories.',
    ],
  ],
  notes: [
    ['The players know none of this.'],
    [
      'Shadow leaks out of the ',
      refs.locations.shadow_realm,
      ' into the world at a leak, or barrier, near ',
      refs.locations.fajanet,
      '. It is the only open leak, and the only source of Arcane Dust in the world. Arcane Dust is the substance that comes of it. It looks like silver glitter. The same Dust can be burned as fuel or taken as a drug. As fuel it is like gasoline or propane: it is burned. Crystals are the older way of powering large machinery, and are more like batteries and solar cells. Who makes it and who receives it is recorded on ',
      refs.npcs.light_13th_marshal,
      '.',
    ],
    [
      'What leaks is entropy. Behind the ',
      refs.locations.shadow_realm,
      ' lies the Entropy Plane (the Negative Energy Plane of the rules). The ',
      refs.locations.shadow_realm,
      ' is a layer between that plane and the world, like the Shadowfell. Near ',
      refs.locations.fajanet,
      ' the layer is worn thin, so the Entropy Plane percolates through it, and that causes the strange things that happen there.',
    ],
    [
      'Entropy here is disconnection, not rot: being lost, isolated, alone and detached, losing yourself and your ties to others, giving up, emotions decaying, empathy fading, until only an emotionless husk is left. The Dust does exactly this to its users. Arcane Dust is entropy gone solid, something like voidstone.',
    ],
    [
      'The name hides it. ',
      refs.npcs.gnome_dust_harvesters,
      ' harvest the condensed voidstone and named it Arcane Dust, so that nobody would ask where it comes from. It powers the machines of the world. Infusing it into energy crystals is new, experimental and unstable: ',
      refs.vehicles.ride_the_lightning,
      ' is one such hybrid.',
    ],
    [
      'There used to be a second leak, near ',
      refs.locations.verdant_haven,
      '. It was closed long before the Second Great War, before anyone had learned to make Dust, so ',
      refs.locations.fajanet,
      ' has always been the only source of Arcane Dust. It is where the map stones of ',
      refs.pcs.cassian_veyl,
      ' lead: behind Gamora Quill’s hidden door.',
    ],
    [
      'The people of ',
      refs.locations.verdant_haven,
      ' closed the second leak, and they keep it closed. Entropy is disconnection, so a leak closes where people belong together. They settled around it, sat up together through the nights, and stayed. Their connectedness is the seal, and it would wear thin again if the village fell apart.',
    ],
    [
      refs.locations.fajanet,
      ' could be sealed the same way. Its five-day festival kept the nights safe for this reason (',
      refs.events.n2_e025,
      '). It is never allowed to go on for long, because a night without shadow is a morning without Dust, and the marshals demand their Dust. If the party makes ',
      refs.locations.fajanet,
      ' a place where people belong, with festival after festival, the rift closes for good. Nobody has to be sacrificed.',
    ],
    [
      'In the morning the shadow condenses into tiny droplets, which solidify into the silvery Dust. Once it has condensed, it no longer takes anyone. It likes to collect on living things with a lot of surface area. Grass is superbly good at collecting it, which is why the grass is an important part of ',
      refs.locations.fajanet,
      '.',
    ],
    [
      'The night at ',
      refs.locations.fajanet,
      ' is dangerous because the shadow literally comes out and kills people, taking them into the ',
      refs.locations.shadow_realm,
      '. They are not gone at once: they churn in the turbulence of the ',
      refs.locations.shadow_realm,
      ' as shadows, still partly themselves, before final entropy takes them. Being lost is something else: it comes from taking Arcane Dust.',
    ],
    [
      'As a drug, Arcane Dust is as strong and as addictive as the worst there are. It makes its users lost: they lose memories, then their sense of self, then control.',
    ],
    [
      'People get lost from taking too much Arcane Dust. Every dose disconnects the user a little more from their emotional network field, and every dose makes them forget more of their past life. It starts as relief from social tension, from the stress of keeping up social pretences. Like many drugs it loosens social connections, but this one goes on until they break completely. ',
      refs.npcs.light_13th_marshal,
      ' writes those connections back by writing about the users’ lives, thoughts and emotions.',
    ],
    [
      'Crystals do not come from the leak. They are mined, then charged and recharged with magical devices. They cost nobody their memories.',
    ],
    [
      'Arcane Dust spoils fast. As a drug it is good for a day or two, and as fuel for a week or two. Everyone who runs on it needs a steady supply. Spoiled Dust stops glittering after a while, and later it disappears completely, so no old Dust lies around anywhere.',
    ],
    [
      'The dwarves and the elves fought the Second Great War, machine against magic, and it ended about sixty years ago, within living memory. The elves lost. Their nations were destroyed and no elven realm is left; the survivors live on scattered, in small enclaves such as ',
      refs.locations.verdant_haven,
      ', as refugees, in mixed villages, and as people sold into slavery. It is the same war as the war of the marshals against the elves: the marshals ordered it, and the dwarves built the machines and marched. Nothing records a first great war yet.',
    ],
    [
      'The dwarven war machines ran on Arcane Dust, and the Dust they carried disappeared long ago. A war machine left on a battlefield does nothing unless someone fits it with a crystal or feeds it fresh Dust, and even then it is unlikely to work to any degree: like a car abandoned outside for twenty years, it may not start, may run badly, or may have lost some functions completely, and these machines were also damaged in a warzone.',
    ],
    [
      'Working ideas, not settled: the fuel is part of why the machines won that war. Still open: what ',
      refs.npcs.the_12th_marshal,
      ' does with the fuel, and how the war of dwarves and elves relates to the fighting between the marshals.',
    ],
  ],
  plots: [
    {
      name: 'An old crystal mine',
      hook: [
        [
          refs.vehicles.little_purple,
          ' is fully charged since ',
          refs.events.n2_e232,
          ', so she no longer needs a crystal. What else could bring the party to ',
          refs.locations.the_old_crystal_mine,
          ' when they reach ',
          refs.locations.rustmoor,
          '? ',
          refs.pcs.auren,
          ' can read the dwarven markings inside.',
        ],
      ],
    },
    {
      name: 'The war of machine and magic',
      hook: [
        [
          'Let the party find the old war in pieces: a ruin, a veteran, a grudge. ',
          refs.pcs.swift_starblade,
          ' is a half-elf, so ask his player what his people did in it.',
        ],
      ],
    },
    {
      name: 'What Arcane Dust takes',
      hook: [
        [
          'The party has been offered Arcane Dust once and did not buy. Show them a user who has lost too much.',
        ],
      ],
      npcs: [refs.npcs.skynet_gang_leader],
      events: [refs.events.n2_e183],
    },
    {
      name: 'The dragon’s share',
      hook: [
        [
          'Worshippers of ',
          refs.npcs.the_12th_marshal,
          ' live far too long. Where do those years come from?',
        ],
      ],
      npcs: [refs.npcs.the_12th_marshal],
      events: [refs.events.n2_e079],
    },
  ],
})
