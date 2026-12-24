import { refs } from '#/data/generated/refs.ts'
import { create as createItem } from '#/definitions/item.ts'

export default createItem({
  name: 'Shell of the Hundredth Ask',
  avatar: '/assets/items/shell-of-the-hundredth-ask.webp',
  icon: 'gi/GiTripleShells',
  category: 'Wondrous Item',
  currentOwner: refs.npcs.dobb,
  carriedBy: null,
  craftedBy: null,
  notes: [
    [
      'An uncommon magic shell on a seaweed cord, worn smooth by a nervous thumb. ',
      refs.npcs.dobb,
      ' held it every time he proposed to ',
      refs.npcs.nessa,
      '.',
    ],
    [
      'When you fail a Charisma (',
      refs.rules.persuasion,
      ') check while holding it, the shell whispers another way to ask. Say it a different way and roll again. You must use the new roll. It works once, then again after a ',
      refs.rules.long_rest,
      '.',
    ],
  ],
  background: [
    [
      refs.npcs.dobb,
      ' has no idea that it is magic. It has whispered to him a hundred times, and he asked the same way every time.',
    ],
  ],
})
