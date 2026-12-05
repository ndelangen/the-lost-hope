import { refs } from '#/data/generated/refs.ts'
import { create as createLocation } from '#/definitions/location.ts'

export default createLocation({
  name: 'The Turret',
  icon: 'gi/GiPokerHand',
  type: 'building',
  parent: refs.locations.rustmoor,
  at: [1229, 563],
  notes: [
    [
      'A gambling den in ',
      refs.locations.rustmoor,
      ', inside a huge gun turret torn off a dead battleship. It still sits on its turning ring, and the whole room creaks slowly round through the night. People stake salvage as often as coin, and the house weighs every stake on a big brass scale.',
    ],
  ],
})
