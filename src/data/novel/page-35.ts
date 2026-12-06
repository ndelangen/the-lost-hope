import { refs } from '#/data/generated/refs.ts'
import { create as createPage } from '#/definitions/novel.ts'

export default createPage({
  blocks: [
    {
      layout: 'wideRight',
      panels: [
        { event: refs.events.n2_e218, art: { from: 'event' } },
        {
          event: refs.events.n2_e219,
          art: { from: 'event' },
        },
      ],
    },
    {
      layout: 'halves',
      panels: [
        { event: refs.events.n2_e220, art: { from: 'event' } },
        {
          event: refs.events.n2_e221,
          art: { from: 'event' },
        },
      ],
    },
    {
      layout: 'halves',
      panels: [
        { event: refs.events.n2_e221, art: { from: 'event', index: 1 } },
        { event: refs.events.n2_e221, art: { from: 'event', index: 2 } },
      ],
    },
    {
      layout: 'cinema',
      panels: [
        {
          event: refs.events.n2_e222,
          art: { from: 'event' },
          review: {
            fix: 'regenerate',
            note: 'Reads as a jumble: Devan swings a sword instead of Steve, Cassian just stands in a doorway, the defenders look like ordinary Tempest soldiers, and a broken sphere fills the left. Show the two bow rooms being cleared: Devan pushing into the next fight with Steve, Cassian casting from the doorway behind him, Auren in the other room, Swift slipping into cover.',
          },
        },
      ],
    },
  ],
})
