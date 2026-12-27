import { create as createItem } from '#/definitions/item.ts'

export default createItem({
  name: 'Powder Charge',
  icon: 'gi/GiPowderBag',
  category: 'Ammunition',
  currentOwner: null,
  carriedBy: null,
  craftedBy: null,
  stack: true,
  notes: [
    [
      'A cloth bag of black powder, measured for one shot from a ship’s cannon. Keep it dry and away from flames.',
    ],
  ],
})
