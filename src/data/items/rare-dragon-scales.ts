import { refs } from '#/data/generated/refs.ts'
import { create as createItem } from '#/definitions/item.ts'

export default createItem({
  name: 'Rare Dragon Scales',
  avatar: '/assets/items/rare-dragon-scales.webp',
  icon: 'gi/GiScales',
  category: 'Trade Good',
  currentOwner: refs.pcs.devan,
  carriedBy: refs.pcs.devan,
  craftedBy: null,
  quantity: 2,
})
