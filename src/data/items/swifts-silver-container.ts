import { refs } from '#/data/generated/refs.ts'
import { create as createItem } from '#/definitions/item.ts'

export default createItem({
  name: 'Swift’s Silver Container',
  avatar: '/assets/items/swift-s-silver-container.webp',
  icon: 'gi/GiLockedChest',
  category: 'Wondrous Item',
  currentOwner: refs.pcs.swift_starblade,
  carriedBy: refs.pcs.swift_starblade,
  craftedBy: null,
  notes: [
    [
      'A sealed silver container won by ',
      refs.pcs.swift_starblade,
      ' during ',
      refs.events.n2_e105,
      '. It holds an unrevealed valuable item.',
    ],
  ],
  background: [
    [
      'It contains a key. Nothing about it is explained: to ',
      refs.pcs.swift_starblade,
      ' it is just a key.',
    ],
    [
      'The key works on some doors with the right type of lock. It opens the locked door, but not onto the room behind it: it opens onto a broom closet. Whoever steps into the closet and uses the key from the inside can open it onto any door they have previously opened.',
    ],
    [
      'It is an old-style closet key, so it only fits stationary doors with that kind of old keyhole, not just any door. The DM decides door by door whether it works (“this door you can do it at”, or “this room has no closets”). The player can try it anywhere, and NPCs who watch will ask what on earth he is trying to do.',
    ],
    [
      'The hint comes on its own. Sooner or later ',
      refs.pcs.swift_starblade,
      ' steps into the closet and closes the door behind him. The door is then locked and he has to use the key. At that point the demon voice he knows well from ',
      refs.items.demon_possessed_flying_broom,
      ' asks: “WHERE TO, MASTER?”',
    ],
    [
      'The inspiration is the television series The Lost Room, and the broom closet is a nod to The Stanley Parable.',
    ],
    [
      'The closet is the same bargain with the demon as the crossroads ritual from ',
      refs.events.n2_e167,
      ': it wants an innocent. Whoever ',
      refs.pcs.swift_starblade,
      ' locks in to take the ',
      refs.items.demon_possessed_flying_broom,
      '’s place has to be innocent, or the swap fails. It has to be a real, thinking human being whose soul is still their own: not an animal, a familiar, or someone whose soul is already bound or taken.',
    ],
    [
      'The person locked in is lost for good: the demon takes them, and no later swap brings them back. Using the closet is an act of real evil.',
    ],
    [
      'The closet is the size of a broom closet: the whole party fits, but it is a squeeze. ',
      refs.pcs.swift_starblade,
      ' can store items in it, and they stay safely where he left them. The only swap that ever happens is a person for the ',
      refs.items.demon_possessed_flying_broom,
      '.',
    ],
  ],
  foretold: [
    {
      what: [[refs.pcs.swift_starblade, ' can open it. It opens at no other time.']],
      when: { type: 'fullMoon' },
    },
  ],
})
