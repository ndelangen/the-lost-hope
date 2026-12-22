import { refs } from '#/data/generated/refs.ts'
import { create as createEvent } from '#/definitions/event.ts'

export default createEvent({
  name: 'Devan learns what the Fiddler took',
  day: 24,
  location: refs.locations.ride_the_lightning_main_deck,
  mark: { type: 'avatar', of: refs.pcs.devan },
  notes: [
    [
      'Beside ',
      refs.npcs.sergeant_collins,
      ', ',
      refs.pcs.devan,
      ' recognized ',
      refs.npcs.durgan_ashfang,
      ', his closest friend from the old squad. He realized it was their bond he had lost in his first game with ',
      refs.npcs.the_fiddler,
      '. Ashfang had the same glassy stare as the captive ',
      refs.npcs.hand_breaker,
      ' and looked at him without recognition.',
    ],
  ],
  illustrations: ['/assets/scenes/the-helm.webp'],
})
