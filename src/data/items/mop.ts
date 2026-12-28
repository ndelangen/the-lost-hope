import { create as createItem } from '#/definitions/item.ts'

export default createItem({
  name: 'Mop',
  avatar: '/assets/items/mop.webp',
  icon: 'gi/GiBroom',
  category: 'Adventuring Gear',
  currentOwner: null,
  carriedBy: null,
  craftedBy: null,
  stack: true,
  notes: [['A mop for swabbing the deck.']],
})
