import { refs } from '#/data/generated/refs.ts'
import { create as createPage } from '#/definitions/novel.ts'

export default createPage({
  blocks: [
    {
      layout: 'insetMap',
      panels: [
        { event: refs.events.n2_e223, art: { from: 'event' } },
        {
          event: refs.events.n2_e223,
          art: { from: 'map', of: refs.locations.ride_the_lightning_main_deck },
        },
      ],
    },
    {
      layout: 'pair',
      panels: [
        { event: refs.events.n2_e223, art: { from: 'portrait', of: refs.npcs.hand_breaker } },
        { event: refs.events.n2_e223, art: { from: 'portrait', of: refs.npcs.cloaked_snatcher } },
      ],
    },
    {
      layout: 'halves',
      panels: [
        { event: refs.events.n2_e223, art: { from: 'event', index: 1 } },
        { event: refs.events.n2_e223, art: { from: 'event', index: 2 } },
      ],
    },
  ],
})
