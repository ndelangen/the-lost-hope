import { create as createItem } from '#/definitions/item.ts'

export default createItem({
  name: 'Rare Dragon Scales',
  avatar: '/assets/items/rare-dragon-scales.webp',
  icon: 'gi/GiScales',
  category: 'Trade Good',
  currentOwner: null,
  carriedBy: null,
  craftedBy: null,
  stack: true,
})
