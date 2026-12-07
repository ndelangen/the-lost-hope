import { refs } from '#/data/generated/refs.ts'
import { create as createGame } from '#/definitions/game.ts'

export default createGame({
  name: 'Bubbles',
  dealers: [refs.npcs.caves_of_steel_fisher],
  summary:
    'Shake five dice under a shell, then outbid each other on what everyone has rolled until someone calls “Bubbles!”',
  rules: [
    [
      'Every player gets five dice carved from fish bone and a shell to shake them under. The one on each die is carved as a little pearl.',
    ],
    [
      'Everyone shakes at once and peeks under their own shell. Nobody sees anyone else’s dice.',
    ],
    [
      'Going round the table, each player makes a bid about all the dice under all the shells, such as “seven fours”: there are at least seven fours on the table. Pearls are wild and count as any number.',
    ],
    [
      'Each bid must beat the last one: more dice of any number, or the same count of a higher number. Pearls cannot be bid.',
    ],
    [
      'Instead of bidding, a player may call “Bubbles!” on the last bid. Every shell comes up. If there are at least as many as were bid, the caller loses a die. If not, the bidder loses a die.',
    ],
    [
      'Every die a player loses costs them one pearl, which goes into the pot. A player out of pearls may stake a story instead: for every die they lose, they tell the table something true about the world outside.',
    ],
    [
      'The player who lost the die starts the next round. A player with no dice left is out, and the last one with dice under their shell takes the pot.',
    ],
  ],
  dealing: [
    [
      'There is no house: the players play each other, and the pot goes to whoever is left. With a full table, give everyone three dice instead of five, so a game takes minutes, not an hour.',
    ],
    [
      'Play the fishers like this. Count the dice a fisher cannot see and divide by three: that is how many of any one number they expect out there, pearls included. Add the fisher’s own matching dice. A fisher bids up to that total, and calls “Bubbles!” on a bid that beats it by two or more.',
    ],
    [
      'The fishers are bad liars. When one bluffs, their gill slits flutter. A player who watches for it makes a Wisdom (',
      refs.rules.insight,
      ') check, DC 12, and on a success learns whether the fisher’s last bid was a bluff.',
    ],
    [
      'Nobody minds losing. Every pearl that goes into the pot gets a cheer, and a story staked in place of a pearl gets a bigger one.',
    ],
  ],
})
