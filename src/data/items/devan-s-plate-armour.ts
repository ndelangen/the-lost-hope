import { refs } from '#/data/generated/refs.ts'
import { create as createItem } from '#/definitions/item.ts'

export default createItem({
  name: "Devan's Plate Armour",
  avatar: '/assets/items/devan-s-plate-armour.webp',
  icon: 'gi/GiBreastplate',
  category: 'Armor',
  currentOwner: null,
  carriedBy: null,
  craftedBy: null,
  notes: [
    [
      'A commissioned suit of +1 plate armour, fitted by ',
      refs.npcs.bessy,
      '. ',
      refs.pcs.devan,
      ' has picked it up and wears it.',
    ],
  ],
})
