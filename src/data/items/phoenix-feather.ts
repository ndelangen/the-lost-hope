import { create as createItem } from '#/definitions/item.ts'

export default createItem({
  name: 'Phoenix Feather',
  avatar: '/assets/items/phoenix-feather.webp',
  icon: 'gi/GiFeather',
  category: 'Trade Good',
  currentOwner: null,
  carriedBy: null,
  craftedBy: null,
  notes: [['A luminous feather from a phoenix.']],
})
