import { refs } from '#/data/generated/refs.ts'
import { create as createPage } from '#/definitions/novel.ts'

export default createPage({
  blocks: [
    { layout: 'splash', panels: [{ event: refs.events.n2_e224, art: { from: 'event' } }] },
    {
      layout: 'halves',
      panels: [
        { event: refs.events.n2_e225, art: { from: 'event' } },
        { event: refs.events.n2_e226, art: { from: 'event' } },
      ],
    },
    {
      layout: 'stackRight',
      panels: [
        { event: refs.events.n2_e227, art: { from: 'event' } },
        { event: refs.events.n2_e227, art: { from: 'event', index: 1 } },
        { event: refs.events.n2_e227, art: { from: 'event', index: 2 } },
      ],
    },
  ],
})
