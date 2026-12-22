import { refs } from '#/data/generated/refs.ts'
import { create as createQuest } from '#/definitions/quest.ts'

export default createQuest({
  name: 'What Did Devan Lose to the Fiddler?',
  icon: 'gi/GiComa',
  type: 'mystery',
  notes: [[refs.pcs.devan, ' must discover what part of himself is missing or dormant.']],
  status: 'resolved',
  clues: [
    [
      refs.events.n2_e105,
      ' — during ',
      refs.npcs.the_fiddler,
      '’s three-round game, ',
      refs.pcs.devan,
      ' gained ',
      refs.effects.omen,
      ' but was left with ',
      refs.effects.something_missing_or_dormant,
      '.',
    ],
  ],
  conclusion: [
    [
      refs.events.n2_e226,
      ' revealed that ',
      refs.pcs.devan,
      ' lost his bond with ',
      refs.npcs.durgan_ashfang,
      '.',
    ],
  ],
})
