import { create as createItem } from '#/definitions/item.ts'

export default createItem({
  name: 'Mop',
  icon: 'gi/GiBroom',
  category: 'Adventuring Gear',
  currentOwner: null,
  carriedBy: null,
  craftedBy: null,
  stack: true,
  notes: [['A mop for swabbing the deck.']],
})
