import { refs } from '#/data/generated/refs.ts'
import { create as createItem } from '#/definitions/item.ts'

export default createItem({
  name: 'Demon-Possessed Flying Broom',
  avatar: '/assets/items/demon-possessed-flying-broom.webp',
  icon: 'gi/GiMagicBroom',
  category: 'Wondrous Item',
  currentOwner: refs.pcs.swift_starblade,
  carriedBy: null,
  craftedBy: null,
  notes: [
    [
      'A flying broom possessed by a demon. It survived the destruction of ',
      refs.pcs.swift_starblade,
      '’s carried magical items because it is an artifact, but it disappeared to an unknown location and may be recoverable.',
    ],
  ],
  background: [
    [
      'It stands in the broom closet that the key inside ',
      refs.items.swifts_silver_container,
      ' opens. To get it back, ',
      refs.pcs.swift_starblade,
      ' has to lock someone into the closet in its place, and that person has to be innocent or the swap fails: a real, thinking human being whose soul is still their own. An animal, a familiar or someone whose soul is already bound or taken does not count.',
    ],
    [
      'The closet and the crossroads ritual from ',
      refs.events.n2_e167,
      ' are the same bargain with the demon, offered through two doors: it wants an innocent. The ritual takes the heart of one, the closet takes the whole person.',
    ],
    [
      'Whoever is locked in is lost for good: the demon takes them and there is no way back, not even by a later swap. Getting the broom back is an act of real evil, because it is a demon broom.',
    ],
  ],
})
