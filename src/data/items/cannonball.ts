import { create as createItem } from '#/definitions/item.ts'

export default createItem({
  name: 'Cannonball',
  avatar: '/assets/items/cannonball.webp',
  icon: 'gi/GiCannonBall',
  category: 'Ammunition',
  currentOwner: null,
  carriedBy: null,
  craftedBy: null,
  stack: true,
  notes: [['An iron ball for a ship’s cannon. One is used up with every shot.']],
})
