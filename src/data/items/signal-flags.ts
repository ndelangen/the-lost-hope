import { create as createItem } from '#/definitions/item.ts'

export default createItem({
  name: 'Signal Flags',
  avatar: '/assets/items/signal-flags.webp',
  icon: 'gi/GiFlyingFlag',
  category: 'Mount or Vehicle',
  currentOwner: null,
  carriedBy: null,
  craftedBy: null,
  stack: true,
  notes: [['A set of coloured flags for sending messages from ship to ship by day.']],
})
