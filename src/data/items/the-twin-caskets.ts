import { refs } from '#/data/generated/refs.ts'
import { create as createItem } from '#/definitions/item.ts'

export default createItem({
  name: 'The Twin Caskets',
  avatar: '/assets/items/the-twin-caskets.webp',
  icon: 'gi/GiSarcophagus',
  category: 'Wondrous Item',
  currentOwner: refs.organizations.les_echappes,
  carriedBy: null,
  craftedBy: null,
  notes: [['A pair of linked caskets. What is put in one comes out of the other.']],
  background: [
    [
      'One casket stands in the hideout of ',
      refs.organizations.les_echappes,
      ' on ',
      refs.locations.cendree,
      ', the other in ',
      refs.locations.sylvaranth_bunker,
      ', an old bunker in the cliff at ',
      refs.locations.sylvaranth,
      '. They link only to each other. Nobody knows why one sits there.',
    ],
    [
      'They carry only objects, never a living creature. A corpse is an object, so the dead can cross. ',
      refs.npcs.the_1st_marshal,
      ' allows them for that reason. They are not a portal: ',
      refs.npcs.light_13th_marshal,
      ' had no part in them.',
    ],
  ],
})
