import { refs } from '#/data/generated/refs.ts'
import { create as createEffect } from '#/definitions/effect.ts'

export default createEffect({
  name: 'Something Missing or Dormant',
  icon: 'gi/GiComa',
  on: [refs.pcs.devan],
  cause: refs.cards.the_omen,
  began: refs.events.n2_e105,
  rules: [
    [
      refs.pcs.devan,
      ' lost his bond with ',
      refs.npcs.durgan_ashfang,
      ' at the table of ',
      refs.npcs.the_fiddler,
      '. ',
      refs.events.n2_e226,
      ' revealed what was missing.',
    ],
  ],
})
