import { create as createItem } from '#/definitions/item.ts'

export default createItem({
  name: 'Raw Meat',
  avatar: '/assets/items/raw-meat.webp',
  icon: 'gi/GiMeat',
  category: 'Food and Drink',
  currentOwner: null,
  carriedBy: null,
  craftedBy: null,
  stack: true,
  notes: [['Fresh raw meat, counted by the kilogram.']],
})
