import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'The Old Battlefield',
  publicMapLandmark: true,
  aliases: ['The Scrapfields', 'The Graveyard of Giants', 'The Scarred Lands', 'The Meeting Front'],
  icon: 'gi/GiBattleMech',
  illustration: '/assets/locations/the-old-battlefield-illustration.webp',
  type: 'wilderness',
  parent: refs.locations.vharza,
  at: [260, 326],
  map: { url: '/assets/maps/the-old-battlefield.jpg', width: 3072, height: 2048 },
  notes: [
    [
      'A giant old battlefield, strewn with giant machines, mines and crashed flying ships, in layers on top of layers of destruction. ',
      refs.locations.rustmoor,
      ' stands at its edge.',
    ],
    [
      'It is a garbage dump and a battlefield at once: huge crashed battleships, dead forests, sludge rivers, dust and desert.',
    ],
    [
      'The place has many names, depending on who you ask. The scavengers of ',
      refs.locations.rustmoor,
      ' and the merchants who buy from them call it the Scrapfields: to them it is a place to work, not a grave.',
    ],
    [
      'Old dwarven veterans of the Second Great War, who built and marched the war machines, call it the Graveyard of Giants, for the machines they left there.',
    ],
    ['The elves, who lost that war here, call it the Scarred Lands.'],
    [
      'In the marshals’ own records, and among their officers and soldiers, it is the Meeting Front: whichever marshals are at war, this is where they still meet.',
    ],
  ],
  background: [
    [
      'More than one war was fought here: the war of the marshals against the elves, and the fighting between the marshals themselves.',
    ],
    [
      'The war of the marshals against the elves is the Second Great War. The marshals ordered it, and the dwarves built the machines and marched.',
    ],
  ],
})
