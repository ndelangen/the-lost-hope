import { refs } from '#/data/generated/refs.ts'
import { create as createItem } from '#/definitions/item.ts'

export default createItem({
  name: 'Nimbus Dungeon Stamp Card',
  avatar: '/assets/items/nimbus-dungeon-stamp-card.webp',
  icon: 'gi/GiPassport',
  category: 'Other',
  currentOwner: refs.organizations.beasts_and_dwarf,
  carriedBy: null,
  craftedBy: null,
  quantity: 1,
  notes: [
    [
      'A single stamp card authorizing the party’s first sponsored dungeon. Its official name, geographic coverage, and any wider stamp or reward rules are unconfirmed.',
    ],
  ],
})
