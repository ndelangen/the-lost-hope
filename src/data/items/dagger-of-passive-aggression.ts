import { refs } from '#/data/generated/refs.ts'
import { create as createItem } from '#/definitions/item.ts'

export default createItem({
  name: 'Dagger of Passive Aggression',
  avatar: '/assets/items/dagger-of-passive-aggression.webp',
  icon: 'gi/GiDaggerRose',
  category: 'Weapon',
  currentOwner: refs.pcs.swift_starblade,
  carriedBy: refs.pcs.swift_starblade,
  craftedBy: null,
  notes: [['A golden magical dagger that makes a passive-aggressive remark whenever it is used.']],
})
