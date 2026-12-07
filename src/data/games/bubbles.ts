import { refs } from '#/data/generated/refs.ts'
import { create as createGame } from '#/definitions/game.ts'

export default createGame({
  name: 'Bubbles',
  dealers: [refs.npcs.caves_of_steel_fisher],
  summary:
    'One against one: stake something of your own, roll two d6, a d8 and a d4 under a shell, outbid each other on what both of you rolled, and call “Bubbles!” on a lie.',
  rules: [
    [
      'Bubbles is played one against one: a guest against a fisher. Stakes come first. The guest puts up one thing of their own that they would miss, and tells its story. The fisher puts up a prize the guest picks if they win: a DM token, or one sea treasure of the Caves, such as a cap of water breathing, a cloak of the manta ray, a ring of the dolphin or a pair of clarifying goggles. Both agree, or there is no game.',
    ],
    [
      'Each side rolls two d6, a d8 and a d4 under a shell and peeks. A d8 that shows a 7 or an 8 is put face up beside the shell and sits out the round. Dice that are lost are set aside in view, so both know what the other still holds.',
    ],
    [
      'Ones are pearls: wild on every die, counting as any number. A bid is “at least so many of a number”, from 2 to 6, counting the dice under both shells, such as “three fours”. Pearls cannot be bid.',
    ],
    ['Each new bid raises the count, or keeps the count and names a higher number.'],
    [
      'Instead of bidding, a player may call “Bubbles!” Both shells come up. If the bid was true, the caller loses a die. If not, the bidder does. Whoever loses picks which die to give up.',
    ],
    [
      'Whoever just lost a die says who bids first in the next round. In the first round, the guest says. Both roll again.',
    ],
    ['Down to one die, you lose, and the winner takes both stakes.'],
    [
      'Onlookers may bet pearls on either player with a friend of the fisher, at even money: a winning bet doubles its pearls.',
    ],
  ],
  dealing: [
    [
      'Play the fisher yourself, as a person who wants to win, not by a formula. A table of four will crack any fixed pattern within two games. Keep its dice under a cup in front of the screen, rolled before the first bid, so the dice decide and not you.',
    ],
    [
      'Say the two bands out loud when you teach it: 2 to 4 are on every die, 5 and 6 only on the d6 and d8. Pearls count anywhere. A d4 matches a 2, 3 or 4 half the time, a d6 a third, a d8 a quarter, and a quarter of the time the d8 sits out face up, which tells both sides something.',
    ],
    [
      'A game takes three to five rounds, about four on average. It is even between equal players, and comebacks happen: the loser of the first round still wins about a quarter of the time. Fewer dice means less to go on, so the side ahead wins a round a little more often.',
    ],
    [
      'Refuse a stake with no story behind it: “That’s just a thing.” Decide beforehand which plot items you would take if they were lost. A winning fisher shows the keepsake round the balcony and keeps it. A losing one pays at once, laughing. Each fisher has one sea treasure to lose: once it is gone, it can only stake the DM token.',
    ],
    [
      'Expect magic. Let a mind-reading spell work, then ask for a Dexterity (',
      refs.rules.sleight_of_hand,
      ') or Charisma (',
      refs.rules.deception,
      ') check, DC 15, to hide it. Caught, the guest forfeits the stake, and the table goes quiet: hurt, not angry.',
    ],
  ],
})
