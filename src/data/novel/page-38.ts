import { refs } from '#/data/generated/refs.ts'
import { create as createPage } from '#/definitions/novel.ts'

export default createPage({
  blocks: [
    {
      layout: 'stackRight',
      panels: [
        { event: refs.events.n2_e228, art: { from: 'event' } },
        { event: refs.events.n2_e229, art: { from: 'event' } },
        { event: refs.events.n2_e230, art: { from: 'event' } },
      ],
    },
    {
      layout: 'halves',
      panels: [
        { event: refs.events.n2_e231, art: { from: 'event' } },
        { event: refs.events.n2_e232, art: { from: 'event' } },
      ],
    },
    { layout: 'splash', panels: [{ event: refs.events.n2_e233, art: { from: 'event' } }] },
  ],
})
