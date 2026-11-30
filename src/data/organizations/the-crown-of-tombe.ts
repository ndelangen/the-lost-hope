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
      ': the dragon would protect Tombe. As the society grew strong under its protection, the island could no longer sustain it, so to keep protecting them the dragon demanded tribute: at first 100 human lives a month, to be eaten. The number has been adjusted as the population changed ever since. It has grown far beyond that first hundred: today about 2,500 a month, roughly 80 a day, carried by a daily train up Tombe’s great mountain, where the dragon takes them at the summit.',
    ],
    [
      'The Crown still governs, but how it exists and how it governs has changed beyond recognition over the generations. Over those years politics took the pact out of conversation and living memory, and the story was twisted in many ways. Its terms could be renegotiated; nobody remembers that.',
    ],
    [
      'Today the Crown is the king and the Matriarch. It once meant the whole royal family, but the people demanded an end to heredity. At 60 the king names three possible heirs, all of Tombe votes, and the king is fed. The king appoints the Matriarch, his mother, without an election, and she holds the office until a new king is elected. She keeps the Charter and the records. The king and the Matriarch are exempt from the lottery while they serve, and a Matriarch is exempt for life.',
    ],
    [
      'The present king is a genuinely good person with no hidden motives, who sincerely believes that killing the Tyrant is the happy ending.',
    ],
    [
      'What the people still have and remember is the Charter of Preservation: the surviving document they uphold as law. It stems from the pact, but it has been amended many, many times, refers to other documents and details, and has morphed almost beyond recognition. It now says that leaving Tombe is not allowed, which the pact never said; that the dragon kills all who would come or leave; that it will take tribute or destroy everything; that being tribute is, in the end, a citizen’s duty; and that anyone who believes themselves too important to their community has the right to a hearing. The Charter is about 4,000 years old and has been revised more than twenty times; only the last two revisions are clearly marked, and nobody in the Crown knows why it is the way it is. It still calls the arrangement an agreement, and it refers to older documents that are now lost.',
    ],
    [
      'The records are still there, old versions of the texts included, for anyone who truly wants them. They suffer from too many revisions, and it is so much easier to say the Tyrant is the problem. The Crown has spent so long on how to meet the quota that it is locked into this exact arrangement and sees no way out.',
    ],
    [
      'The tribute is chosen by a completely fair lottery, weighted by age: anyone can grow old, but the older you are, the likelier your name is drawn. Having small children lowers your weight. Some are never drawn: anyone aged 20 or under, parents of children under 16, and ',
      refs.organizations.the_knights_of_the_crown,
      '. Apart from them, everyone on Tombe is in it. Whoever is drawn receives a notice, formal and full of regret, giving them 10 days to report to the distribution city by 09:00. If they do not, a member of their family or community is taken by force. Every legal procedure is free.',
    ],
    [
      'There are processes, procedures and hearings for someone who is indispensable to their community or family. Anyone can offer themselves in another’s place. Prisoners are more likely to be picked.',
    ],
    [
      'Almost nobody runs, even when death is a month away. Leaving breaks the Charter, and someone else is chosen in your place, so the social pressure not to let your family pay your tribute is immense. There is nowhere to go. There are many stories of ships that left and came back with everyone aboard dead, and stories of the Tyrant coming to collect those who leave. As in Bostrom’s fable, the people simply accept this way of life.',
    ],
  ],
})
