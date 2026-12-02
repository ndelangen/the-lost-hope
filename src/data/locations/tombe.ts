import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'Tombe',
  illustration: '/assets/locations/tombe-illustration.webp',
  publicMapLandmark: true,
  icon: 'gi/GiPalmTree',
  type: 'region',
  parent: refs.locations.world,
  at: [1480, 390],
  map: { url: '/assets/maps/tombe.jpg', width: 1536, height: 1024 },
  notes: [['An island realm in the northern ocean, ruled by one of the twelve marshals.']],
  background: [
    [
      'The whole realm of ',
      refs.npcs.the_1st_marshal,
      ': one island, with ',
      refs.locations.cendree,
      ' beside it. The nearest land is the ',
      refs.locations.continent_of_the_dead,
      ', which is also the most dangerous.',
    ],
    [
      'Life on Tombe is wonderful: beautiful, fun and fulfilling. Under the Tyrant’s protection no invader or marshal has ever touched it, and without Arcane Dust its people kept inventing. It has grown into a semi-industrial society that keeps making life better. Not all of the island is settled: parts of it are kept as preserved nature. About one and a half million people live there.',
    ],
    [
      'Every improvement has a price. Whatever lets people live longer, or pollutes more, raises the monthly tribute.',
    ],
    [
      'The people and the Tyrant are stuck in a feedback loop and now depend on each other completely. If the dragon stopped eating, the population would explode, and large parts of the economy and culture are built on the tribute. Tombe has no military at all: without the Tyrant anyone could conquer it.',
    ],
    [
      'Its people have not seen another species, or spoken Common, for a very long time. Anyone who is not human, or does not seem so, causes major distress. Visitors need some way to translate.',
    ],
    [
      'Magic has almost died out. Few people live long: the average life is about 50 years, because the lottery is weighted by age, a sane policy for a society that wants to keep its birth rate up. Magic takes years to master, and Tombe lives day by day, relying on machines and technology instead. Steam locomotives carry people between its cities, and Tombe makes and runs on biofuel.',
    ],
    [
      'It has modern farming equipment and food processing, acid batteries, and a little electricity for lighting. The party will never have been as comfortable anywhere as on Tombe.',
    ],
    [
      'Shape and terrain take inspiration from Taiwan: a long island with at least one large mountain.',
    ],
    [
      'Naming: Channel Islands sounds (Norman French of Jersey and Guernsey: bailiffs, states, parishes).',
    ],
  ],
})
