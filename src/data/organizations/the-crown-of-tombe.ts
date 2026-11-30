import { refs } from '#/data/generated/refs.ts'
import { create as createOrganization } from '#/definitions/organization.ts'

export default createOrganization({
  name: 'The Crown of Tombe',
  icon: 'gi/GiCrenelCrown',
  notes: [['The body that governs the people of ', refs.locations.tombe, '.']],
  background: [
    [
      'Long ago the Crown made a pact with ',
      refs.npcs.the_1st_marshal,
      ': the dragon would protect Tombe. As the society grew strong under its protection, the island could no longer sustain it, so to keep protecting them the dragon demanded tribute: at first 100 human lives a month, to be eaten. The number has been adjusted as the population changed ever since. It has grown far beyond that first hundred: today about 2,500 a month, roughly 80 a day, carried to the shore by a daily train.',
    ],
    [
      'The Crown still governs, but how it exists and how it governs has changed beyond recognition over the generations. Over those years politics took the pact out of conversation and living memory, and the story was twisted in many ways. Its terms could be renegotiated; nobody remembers that.',
    ],
    [
      'The records are still there, old versions of the texts included, for anyone who truly wants them. They suffer from too many revisions, and it is so much easier to say the Tyrant is the problem. The Crown has spent so long on how to meet the quota that it is locked into this exact arrangement and sees no way out.',
    ],
    [
      'The tribute is chosen by a completely fair lottery, weighted by age: anyone can grow old, but the older you are, the likelier your name is drawn. Having small children lowers your weight. Apart from a few exceptions that keep things running, everyone on Tombe is in it. Whoever is picked is sent as tribute the next month.',
    ],
    [
      'There are processes, procedures and hearings for someone who is indispensable to their community or family. Anyone can offer themselves in another’s place. Prisoners are more likely to be picked.',
    ],
    [
      'Almost nobody runs, even when death is a month away. Leaving breaks the pact, and someone else is chosen in your place, so the social pressure not to let your family pay your tribute is immense. There is nowhere to go. There are many stories of ships that left and came back with everyone aboard dead, and stories of the Tyrant coming to collect those who leave. As in Bostrom’s fable, the people simply accept this way of life.',
    ],
  ],
})
