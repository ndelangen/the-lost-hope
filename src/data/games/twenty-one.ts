import { refs } from '#/data/generated/refs.ts'
import { create as createGame } from '#/definitions/game.ts'

export default createGame({
  name: 'Twenty-One',
  dealers: [refs.npcs.the_fiddler],
  summary: 'Roll d20s to get close to 21 without going over, then make the house beat your total.',
  rules: [
    ['Every player places a bet.'],
    ['The house rolls one d20 where everyone can see it. That is where the house starts.'],
    ['Each player may now double their bet.'],
    [
      'Each player rolls a d20, and may then roll a second and a third, adding them up. A player whose total goes over 21 is bust and loses the bet.',
    ],
    [
      'When every player has finished, the house sees the totals it has to beat and plays last. It may stop at any time. It may roll a d6 as often as it likes, but a d20 only once. If the house goes over 21 it is bust, and every player still standing wins.',
    ],
    [
      'A player whose total beats the house gets the bet back plus five times the bet. The house wins ties.',
    ],
  ],
  houseEdge: 14.7,
  dealing: [
    [
      'Play the house like this: roll the d6 until the house meets or beats the highest total still standing, then stop. Save the one d20 for a house stuck on 1 or 2 that has to reach 17 or more; anywhere else the d6 is the better roll. With several players, aim for the highest total. The house passes the lower totals on the way, but it also busts more often than it would against one player, so a full table does a little better than the edge.',
    ],
    [
      'The edge is for one player against a house that plays as above, with the player rolling again on 17 or less and doubling only when the house shows 17 or 18. Players win about one hand in seven, so most bets are lost, but the 5x wins keep the table exciting.',
    ],
    [
      'The odds were worked out exactly, and checked with 400,000 simulated hands. Two changes to the rules move them a lot. If ties give the bet back, the house keeps under 1 GP in 100. If a win pays 5.5 times the bet, it keeps about 6.5 GP.',
    ],
  ],
})
