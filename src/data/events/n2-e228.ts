import { refs } from '#/data/generated/refs.ts'
import { create as createEvent } from '#/definitions/event.ts'

export default createEvent({
  name: 'Ilsa escapes and Ride the Lightning’s guns fall silent',
  day: 24,
  location: refs.locations.ride_the_lightning_main_deck,
  mark: { type: 'avatar', of: refs.pcs.devan },
  notes: [
    [
      refs.npcs.ilsa_corrow,
      ' faced the party in the doorway of the helm and threatened to cast another Fireball unless they let her leave. It would have killed ',
      refs.pcs.cassian_veyl,
      ' for good. To protect his companions, ',
      refs.pcs.devan,
      ' swore on his paladin oath and his former teacher’s life that she could go, and ',
      refs.pcs.swift_starblade,
      ' held his shot at his word. Corrow fled in a bow escape pod. ',
      refs.npcs.silas_wren,
      '’s image vanished, the guns below fell silent, and the party held the bridge.',
    ],
  ],
  illustrations: ['/assets/scenes/ilsa-escapes-and-ride-the-lightning-s-guns-fall-silent.webp'],
})
