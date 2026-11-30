import { refs } from '#/data/generated/refs.ts'
import { create as createGame } from '#/definitions/game.ts'

export default createGame({
  name: 'The Fiddler’s Draw',
  dealers: [refs.npcs.the_fiddler],
  playedWith: refs.items.deck_of_many_more_things,
  summary: 'Stake something you value, then draw cards from the Deck of Many More Things.',
  rules: [
    ['The table agrees which cards are in the deck: the full deck, or only some of them.'],
    [
      'Each player stakes something they value. It does not have to be gold: an item, their fame or their humanity have all been staked.',
    ],
    [
      'Each player declares how many cards they will draw, then draws them one at a time. Each card takes effect the moment it is drawn.',
    ],
    ['A draw always stands.'],
  ],
  dealing: [
    [
      'The cards are never rigged. Undoing a draw has a price, and it is steep, like the 10,000 GP to release ',
      refs.pcs.cassian_veyl,
      '.',
    ],
  ],
})
