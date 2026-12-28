import { create as createItem } from '#/definitions/item.ts'

export default createItem({
  name: 'Water Cask',
  avatar: '/assets/items/water-cask.webp',
  icon: 'gi/GiWaterGallon',
  category: 'Food and Drink',
  currentOwner: null,
  carriedBy: null,
  craftedBy: null,
  stack: true,
  notes: [['A five-gallon cask of fresh water, enough for five people for a day.']],
})
