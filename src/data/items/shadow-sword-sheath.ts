import { refs } from '#/data/generated/refs.ts'
import { create as createItem } from '#/definitions/item.ts'

export default createItem({
  name: 'Shadow Sword Sheath',
  avatar: '/assets/items/shadow-sword-sheath.webp',
  icon: 'gi/GiScabbard',
  category: 'Wondrous Item',
  currentOwner: null,
  carriedBy: null,
  craftedBy: refs.npcs.bessy,
  notes: [['A permanent sheath made to contain ', refs.items.shadow_sword, '.']],
})
