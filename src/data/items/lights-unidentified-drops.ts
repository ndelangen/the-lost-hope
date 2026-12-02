import { refs } from '#/data/generated/refs.ts'
import { create as createItem } from '#/definitions/item.ts'

export default createItem({
  name: 'Light’s Unidentified Drops',
  avatar: '/assets/items/light-s-unidentified-drops.webp',
  icon: 'fa/FaPrescriptionBottleAlt',
  category: 'Potion',
  currentOwner: null,
  carriedBy: null,
  craftedBy: null,
  notes: [
    [
      'Unidentified drops supplied by ',
      refs.npcs.light_13th_marshal,
      '. Their full purpose and composition are unknown.',
    ],
  ],
})
