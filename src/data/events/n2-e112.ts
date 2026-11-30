import { refs } from '#/data/generated/refs.ts'
import { create as createEvent } from '#/definitions/event.ts'

export default createEvent({
  name: 'The party pays the Fiddler to release Cassian',
  day: 20,
  location: refs.locations.gambling_deck,
  mark: { type: 'icon', name: 'gi/GiPrisoner' },
  notes: [
    [
      'The party paid ',
      refs.npcs.the_fiddler,
      ' 10,000 GP to release ',
      refs.pcs.cassian_veyl,
      ' from ',
      refs.effects.donjon,
      '. ',
      refs.pcs.cassian_veyl,
      ' reappeared somewhere aboard ',
      refs.locations.the_flying_whale,
      ' without the possessions left at the table.',
    ],
    [
      'Before they parted, ',
      refs.npcs.the_fiddler,
      ' warned the party not to enter the third dungeon on their second day among the ',
      refs.locations.three_sky_kingdoms,
      '.',
    ],
  ],
  foretold: [
    {
      what: [
        [refs.npcs.the_fiddler, ' brings a different game to every future meeting with the party.'],
      ],
    },
  ],
  illustrations: ['/assets/scenes/the-party-pays-the-fiddler-to-release-cassian.webp'],
})
